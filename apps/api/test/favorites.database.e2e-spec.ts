import { createHmac, randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { jest } from '@jest/globals';
import { loadConfig } from '@letterly/config';
import {
  disconnectPrisma,
  getPrismaClient,
  type PrismaClient,
} from '@letterly/database';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { configureHttpApplication } from '../src/infrastructure/http/configure-http-application';
import { PrismaModule } from '../src/infrastructure/database/prisma.module';
import { FavoritesModule } from '../src/modules/favorites/favorites.module';

const runRealDatabaseTests = process.env.RUN_REAL_DB_TESTS === '1';
const describeReal = runRealDatabaseTests ? describe : describe.skip;

function signedSessionCookie(token: string, secret: string): string {
  const signature = createHmac('sha256', secret).update(token).digest('base64');
  return `better-auth.session_token=${encodeURIComponent(`${token}.${signature}`)}`;
}

async function withRetry<T>(operation: () => Promise<T>): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      return await operation();
    } catch (error: unknown) {
      lastError = error;
      if (attempt === 3) break;
      await new Promise((resolve) =>
        setTimeout(resolve, 1_000 * (attempt + 1)),
      );
    }
  }

  throw lastError;
}

describeReal('Workspace favorites with a writable database', () => {
  jest.setTimeout(45_000);

  let app: INestApplication<App> | undefined;
  let prisma!: PrismaClient;
  let ownerId: string;
  let otherOwnerId: string;
  let ownerCookie: string;
  let otherOwnerCookie: string;
  let pageOneId: string;
  let pageTwoId: string;
  let templateOneId: string;
  let templateTwoId: string;

  beforeAll(async () => {
    prisma = getPrismaClient();
    const config = loadConfig();

    const activeVersions = await withRetry(() =>
      prisma.templateVersion.findMany({
        where: {
          status: 'ACTIVE',
          template: {
            status: 'ACTIVE',
            category: { status: 'ACTIVE' },
          },
        },
        orderBy: [{ version: 'desc' }],
        select: {
          id: true,
          templateId: true,
          registryKey: true,
        },
        take: 10,
      }),
    );

    const uniqueTemplates = new Map<
      string,
      { versionId: string; templateId: string }
    >();
    for (const row of activeVersions) {
      if (!uniqueTemplates.has(row.templateId)) {
        uniqueTemplates.set(row.templateId, {
          versionId: row.id,
          templateId: row.templateId,
        });
      }
    }
    const seededTemplates = [...uniqueTemplates.values()];
    if (seededTemplates.length < 2) {
      throw new Error(
        'At least two active seeded templates are required for favorites DB tests',
      );
    }
    const firstTemplate = seededTemplates[0]!;
    const secondTemplate = seededTemplates[1]!;
    templateOneId = firstTemplate.templateId;
    templateTwoId = secondTemplate.templateId;

    ownerId = `real-fav-owner-${randomUUID()}`;
    otherOwnerId = `real-fav-other-${randomUUID()}`;
    const ownerSessionToken = randomUUID();
    const otherSessionToken = randomUUID();

    await withRetry(() =>
      prisma.$transaction([
        prisma.user.create({
          data: {
            id: ownerId,
            name: 'Real favorites owner',
            email: `${ownerId}@letterly.test`,
            emailVerified: true,
          },
        }),
        prisma.user.create({
          data: {
            id: otherOwnerId,
            name: 'Other favorites owner',
            email: `${otherOwnerId}@letterly.test`,
            emailVerified: true,
          },
        }),
      ]),
    );

    await withRetry(() =>
      prisma.$transaction([
        prisma.session.create({
          data: {
            id: randomUUID(),
            token: ownerSessionToken,
            userId: ownerId,
            expiresAt: new Date(Date.now() + 60 * 60 * 1000),
          },
        }),
        prisma.session.create({
          data: {
            id: randomUUID(),
            token: otherSessionToken,
            userId: otherOwnerId,
            expiresAt: new Date(Date.now() + 60 * 60 * 1000),
          },
        }),
      ]),
    );

    const secretLetterVersion = await withRetry(() =>
      prisma.templateVersion.findFirst({
        where: {
          registryKey: 'confession.secret-letter',
          status: 'ACTIVE',
        },
        select: { id: true },
      }),
    );
    if (!secretLetterVersion) {
      throw new Error('The active Secret Letter template is not seeded');
    }

    const pageOneSlug = `fav-db-1-${randomUUID().slice(0, 8)}`;
    const pageTwoSlug = `fav-db-2-${randomUUID().slice(0, 8)}`;
    const [createdPageOne, createdPageTwo] = await withRetry(() =>
      prisma.$transaction([
        prisma.page.create({
          data: {
            creatorId: ownerId,
            templateVersionId: secretLetterVersion.id,
            slug: pageOneSlug,
            displaySlug: pageOneSlug,
            status: 'DRAFT',
            contentVersion: 1,
            content: {
              title: 'First favorite letter',
              recipientName: 'Mia',
              mainMessage: 'First test message',
              sections: [],
            },
            settings: {
              theme: 'romantic',
              fontStyle: 'handwritten',
              autoPlayMusic: false,
              music: null,
              responsesEnabled: false,
            },
          },
          select: { id: true },
        }),
        prisma.page.create({
          data: {
            creatorId: ownerId,
            templateVersionId: secretLetterVersion.id,
            slug: pageTwoSlug,
            displaySlug: pageTwoSlug,
            status: 'DRAFT',
            contentVersion: 1,
            content: {
              title: 'Second favorite letter',
              recipientName: 'Noah',
              mainMessage: 'Second test message',
              sections: [],
            },
            settings: {
              theme: 'romantic',
              fontStyle: 'handwritten',
              autoPlayMusic: false,
              music: null,
              responsesEnabled: false,
            },
          },
          select: { id: true },
        }),
      ]),
    );
    pageOneId = createdPageOne.id;
    pageTwoId = createdPageTwo.id;

    ownerCookie = signedSessionCookie(
      ownerSessionToken,
      config.BETTER_AUTH_SECRET,
    );
    otherOwnerCookie = signedSessionCookie(
      otherSessionToken,
      config.BETTER_AUTH_SECRET,
    );

    const moduleFixture = await Test.createTestingModule({
      imports: [PrismaModule, FavoritesModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureHttpApplication(app);
    await app.init();
  });

  afterAll(async () => {
    if (!prisma) {
      await app?.close();
      return;
    }
    if (ownerId && otherOwnerId) {
      await prisma.page.deleteMany({
        where: { creatorId: { in: [ownerId, otherOwnerId] } },
      });
      await prisma.session.deleteMany({
        where: { userId: { in: [ownerId, otherOwnerId] } },
      });
      await prisma.user.deleteMany({
        where: { id: { in: [ownerId, otherOwnerId] } },
      });
    }
    await app?.close();
    await disconnectPrisma();
  });

  it('AC-1 AC-3 AC-4 AC-5 persists favorites with FOR UPDATE idempotency, UTC keyset cursor SQL, isolation, and cascade delete', async () => {
    const server = app!.getHttpServer();

    const pageBefore = await prisma.page.findUniqueOrThrow({
      where: { id: pageOneId },
      select: { updatedAt: true, contentVersion: true },
    });

    // Concurrent double PUT on same page creates one row without mutating Page
    const [putA, putB] = await Promise.all([
      request(server)
        .put(`/api/v1/favorites/pages/${pageOneId}`)
        .set('Cookie', ownerCookie)
        .expect(200)
        .expect('Cache-Control', 'no-store'),
      request(server)
        .put(`/api/v1/favorites/pages/${pageOneId}`)
        .set('Cookie', ownerCookie)
        .expect(200)
        .expect('Cache-Control', 'no-store'),
    ]);
    expect(putA.body).toEqual(putB.body);

    const pageAfter = await prisma.page.findUniqueOrThrow({
      where: { id: pageOneId },
      select: { updatedAt: true, contentVersion: true },
    });
    expect(pageAfter.updatedAt.toISOString()).toBe(
      pageBefore.updatedAt.toISOString(),
    );
    expect(pageAfter.contentVersion).toBe(pageBefore.contentVersion);

    // Cross-creator isolation on PUT and DELETE
    await request(server)
      .put(`/api/v1/favorites/pages/${pageOneId}`)
      .set('Cookie', otherOwnerCookie)
      .expect(404)
      .expect((res) => {
        expect(res.body).toMatchObject({ code: 'PAGE_NOT_FOUND' });
      });

    await request(server)
      .delete(`/api/v1/favorites/pages/${pageOneId}`)
      .set('Cookie', otherOwnerCookie)
      .expect(204);

    // Second page & two templates for real keyset cursor pagination
    await request(server)
      .put(`/api/v1/favorites/pages/${pageTwoId}`)
      .set('Cookie', ownerCookie)
      .expect(200);

    await request(server)
      .put(`/api/v1/favorites/templates/${templateOneId}`)
      .set('Cookie', ownerCookie)
      .expect(200);
    await request(server)
      .put(`/api/v1/favorites/templates/${templateTwoId}`)
      .set('Cookie', ownerCookie)
      .expect(200);

    const idsRes = await request(server)
      .get('/api/v1/favorites/ids')
      .set('Cookie', ownerCookie)
      .expect(200)
      .expect('Cache-Control', 'no-store');
    expect(idsRes.body).toMatchObject({
      pageIds: [pageTwoId, pageOneId],
      templateIds: [templateTwoId, templateOneId],
    });

    // Real PostgreSQL keyset pagination on pages
    const page1 = await request(server)
      .get('/api/v1/favorites/pages?size=1')
      .set('Cookie', ownerCookie)
      .expect(200);
    const page1Body = page1.body as {
      items: Array<{ id: string }>;
      nextCursor: string | null;
    };
    expect(page1Body.items.map((item) => item.id)).toEqual([pageTwoId]);
    expect(page1Body.nextCursor).toEqual(expect.any(String));

    const page2 = await request(server)
      .get(
        `/api/v1/favorites/pages?size=1&cursor=${encodeURIComponent(page1Body.nextCursor!)}`,
      )
      .set('Cookie', ownerCookie)
      .expect(200);
    const page2Body = page2.body as {
      items: Array<{ id: string }>;
      nextCursor: string | null;
    };
    expect(page2Body.items.map((item) => item.id)).toEqual([pageOneId]);
    expect(page2Body.nextCursor).toBeNull();

    // Real PostgreSQL UTC TIMESTAMP(3) raw SQL keyset pagination on templates
    const tpl1 = await request(server)
      .get('/api/v1/favorites/templates?size=1')
      .set('Cookie', ownerCookie)
      .expect(200);
    const tpl1Body = tpl1.body as {
      items: Array<{ id: string; categoryName: string }>;
      nextCursor: string | null;
    };
    expect(tpl1Body.items.map((item) => item.id)).toEqual([templateTwoId]);
    expect(tpl1Body.items[0]?.categoryName.length).toBeGreaterThan(0);
    expect(tpl1Body.nextCursor).toEqual(expect.any(String));

    const tpl2 = await request(server)
      .get(
        `/api/v1/favorites/templates?size=1&cursor=${encodeURIComponent(tpl1Body.nextCursor!)}`,
      )
      .set('Cookie', ownerCookie)
      .expect(200);
    const tpl2Body = tpl2.body as {
      items: Array<{ id: string }>;
      nextCursor: string | null;
    };
    expect(tpl2Body.items.map((item) => item.id)).toEqual([templateOneId]);
    expect(tpl2Body.nextCursor).toBeNull();

    // Real PostgreSQL ON DELETE CASCADE cleanup when Page is permanently deleted
    await prisma.page.delete({ where: { id: pageOneId } });
    const remainingFavRows = await prisma.creatorFavoritePage.findMany({
      where: { creatorId: ownerId },
      select: { pageId: true },
    });
    expect(remainingFavRows.map((row) => row.pageId)).toEqual([pageTwoId]);
  });
});
