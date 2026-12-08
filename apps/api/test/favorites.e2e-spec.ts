import type {
  CanActivate,
  ExecutionContext,
  INestApplication,
} from '@nestjs/common';
import { jest } from '@jest/globals';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { ApiException } from '../src/infrastructure/http/api-exception';
import { configureHttpApplication } from '../src/infrastructure/http/configure-http-application';
import {
  MemoryRateLimitStore,
  RATE_LIMIT_STORE,
  rateLimitPolicies,
} from '../src/infrastructure/http/rate-limit.service';
import type { RateLimitStore } from '@letterly/contracts';
import type { AuthenticatedRequest } from '../src/modules/auth/better-auth-session.guard';
import { BetterAuthSessionGuard } from '../src/modules/auth/better-auth-session.guard';
import { FavoritesModule } from '../src/modules/favorites/favorites.module';
import {
  FAVORITES_REPOSITORY,
  type FavoritesRepository,
} from '../src/modules/favorites/application/favorites.repository';
import {
  FavoriteCreatorUnavailableError,
  FavoritePageNotFoundError,
  FavoritesLimitReachedError,
  FavoriteTemplateUnavailableError,
} from '../src/modules/favorites/application/favorites.errors';
import { PrismaFavoritesRepository } from '../src/modules/favorites/infrastructure/prisma-favorites.repository';
import { encodeFavoriteCursor } from '../src/modules/favorites/presentation/favorite-cursor';

const creatorA = 'creator-favorites-a';
const creatorB = 'creator-favorites-b';
const pageId = '11111111-1111-4111-8111-111111111111';
const templateId = '22222222-2222-4222-8222-222222222222';
const templateVersionId = '33333333-3333-4333-8333-333333333333';
const favoriteRowId = '44444444-4444-4444-8444-444444444444';

class TestSessionGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const userId = req.header('x-test-user');

    if (!userId) {
      throw new ApiException({
        statusCode: 401,
        code: 'UNAUTHENTICATED',
        message: 'Authentication required',
      });
    }

    if (userId === 'disabled-user') {
      throw new ApiException({
        statusCode: 403,
        code: 'ACCOUNT_DISABLED',
        message: 'Account disabled',
      });
    }

    req.authSession = {
      user: { id: userId },
    } as AuthenticatedRequest['authSession'];
    return true;
  }
}

describe('Favorites API (e2e)', () => {
  let app: INestApplication<App>;
  let listFavoritePagesMock: jest.MockedFunction<
    FavoritesRepository['listFavoritePages']
  >;
  let listFavoriteTemplatesMock: jest.MockedFunction<
    FavoritesRepository['listFavoriteTemplates']
  >;
  let favoritePageMock: jest.MockedFunction<
    FavoritesRepository['favoritePage']
  >;
  let unfavoritePageMock: jest.MockedFunction<
    FavoritesRepository['unfavoritePage']
  >;
  let repository: jest.Mocked<FavoritesRepository>;
  let rateLimitStore: RateLimitStore;

  beforeEach(async () => {
    listFavoritePagesMock = jest.fn<FavoritesRepository['listFavoritePages']>();
    listFavoriteTemplatesMock =
      jest.fn<FavoritesRepository['listFavoriteTemplates']>();
    favoritePageMock = jest.fn<FavoritesRepository['favoritePage']>();
    unfavoritePageMock = jest.fn<FavoritesRepository['unfavoritePage']>();
    repository = {
      getFavoriteIds: jest.fn<FavoritesRepository['getFavoriteIds']>(),
      listFavoritePages: listFavoritePagesMock,
      listFavoriteTemplates: listFavoriteTemplatesMock,
      favoritePage: favoritePageMock,
      unfavoritePage: unfavoritePageMock,
      favoriteTemplate: jest.fn<FavoritesRepository['favoriteTemplate']>(),
      unfavoriteTemplate: jest.fn<FavoritesRepository['unfavoriteTemplate']>(),
    };
    const memoryStore = new MemoryRateLimitStore();
    rateLimitStore = {
      checkAvailability: () => memoryStore.checkAvailability(),
      consume: (input) => memoryStore.consume(input),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [FavoritesModule],
    })
      .overrideGuard(BetterAuthSessionGuard)
      .useClass(TestSessionGuard)
      .overrideProvider(PrismaFavoritesRepository)
      .useValue(repository)
      .overrideProvider(FAVORITES_REPOSITORY)
      .useValue(repository)
      .overrideProvider(RATE_LIMIT_STORE)
      .useValue({
        checkAvailability: () => rateLimitStore.checkAvailability(),
        consume: (input: {
          key: string;
          limit: number;
          windowSeconds: number;
        }) => rateLimitStore.consume(input),
      })
      .compile();

    app = moduleFixture.createNestApplication({ bodyParser: false });
    configureHttpApplication(app);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('rejects unauthenticated and disabled callers with Cache-Control: no-store', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/favorites/ids')
      .expect(401)
      .expect('Cache-Control', 'no-store')
      .expect((res) => {
        expect(res.body).toMatchObject({ code: 'UNAUTHENTICATED' });
      });

    await request(app.getHttpServer())
      .get('/api/v1/favorites/ids')
      .set('x-test-user', 'disabled-user')
      .expect(403)
      .expect('Cache-Control', 'no-store')
      .expect((res) => {
        expect(res.body).toMatchObject({ code: 'ACCOUNT_DISABLED' });
      });
  });

  it('returns active favorite IDs, paginated pages, and paginated templates with no-store', async () => {
    const createdAt = new Date('2026-12-01T10:00:00.000Z');
    const updatedAt = new Date('2026-12-02T10:00:00.000Z');
    const favoritedAt = new Date('2026-12-08T07:00:00.123Z');
    repository.getFavoriteIds.mockResolvedValue({
      pageIds: [pageId],
      templateIds: [templateId],
    });
    repository.listFavoritePages.mockResolvedValue({
      items: [
        {
          id: pageId,
          recipientLabel: 'For Elena',
          status: 'ARCHIVED',
          contentVersion: 2,
          preview: { title: 'Saved keepsake' },
          template: {
            id: templateId,
            key: 'secret-letter',
            name: 'Secret Letter',
            templateVersionId,
            version: 1,
            registryKey: 'confession.secret-letter',
          },
          createdAt,
          updatedAt,
          favoritedAt,
        },
      ],
      nextCursor: { createdAt: favoritedAt, id: favoriteRowId },
    });
    repository.listFavoriteTemplates.mockResolvedValue({
      items: [
        {
          id: templateId,
          categoryKey: 'confession',
          categoryName: 'Confession',
          key: 'secret-letter',
          name: 'Secret Letter',
          description: 'A romantic letter.',
          displayOrder: 1,
          currentVersion: {
            id: templateVersionId,
            version: 1,
            registryKey: 'confession.secret-letter',
          },
          favoritedAt,
        },
      ],
      nextCursor: null,
    });

    await request(app.getHttpServer())
      .get('/api/v1/favorites/ids')
      .set('x-test-user', creatorA)
      .expect(200)
      .expect('Cache-Control', 'no-store')
      .expect({
        pageIds: [pageId],
        templateIds: [templateId],
      });

    const pagesRes = await request(app.getHttpServer())
      .get('/api/v1/favorites/pages?size=10')
      .set('x-test-user', creatorA)
      .expect(200)
      .expect('Cache-Control', 'no-store');

    expect(pagesRes.body).toEqual({
      items: [
        {
          id: pageId,
          recipientLabel: 'For Elena',
          status: 'ARCHIVED',
          contentVersion: 2,
          preview: { title: 'Saved keepsake' },
          template: {
            id: templateId,
            key: 'secret-letter',
            name: 'Secret Letter',
            templateVersionId,
            version: 1,
            registryKey: 'confession.secret-letter',
          },
          createdAt: createdAt.toISOString(),
          updatedAt: updatedAt.toISOString(),
          favoritedAt: favoritedAt.toISOString(),
        },
      ],
      nextCursor: encodeFavoriteCursor({
        createdAt: favoritedAt,
        id: favoriteRowId,
      }),
    });

    const templatesRes = await request(app.getHttpServer())
      .get('/api/v1/favorites/templates?size=10')
      .set('x-test-user', creatorA)
      .expect(200)
      .expect('Cache-Control', 'no-store');

    expect(templatesRes.body).toMatchObject({
      items: [
        {
          id: templateId,
          categoryKey: 'confession',
          categoryName: 'Confession',
          key: 'secret-letter',
          name: 'Secret Letter',
          favoritedAt: favoritedAt.toISOString(),
        },
      ],
      nextCursor: null,
    });
  });

  it('validates UUID params, size bounds, and cursors with 422 errors and no-store', async () => {
    await request(app.getHttpServer())
      .put('/api/v1/favorites/pages/not-a-uuid')
      .set('x-test-user', creatorA)
      .expect(422)
      .expect('Cache-Control', 'no-store')
      .expect((res) => {
        expect(res.body).toMatchObject({ code: 'VALIDATION_FAILED' });
      });

    await request(app.getHttpServer())
      .get('/api/v1/favorites/pages?size=51')
      .set('x-test-user', creatorA)
      .expect(422)
      .expect('Cache-Control', 'no-store')
      .expect((res) => {
        expect(res.body).toMatchObject({ code: 'VALIDATION_FAILED' });
      });

    await request(app.getHttpServer())
      .get('/api/v1/favorites/templates?cursor=bad!cursor')
      .set('x-test-user', creatorA)
      .expect(422)
      .expect('Cache-Control', 'no-store')
      .expect((res) => {
        expect(res.body).toMatchObject({ code: 'INVALID_CURSOR' });
      });
  });

  it('maps domain errors cleanly for pages and templates', async () => {
    repository.favoritePage.mockRejectedValueOnce(
      new FavoritePageNotFoundError(),
    );
    await request(app.getHttpServer())
      .put(`/api/v1/favorites/pages/${pageId}`)
      .set('x-test-user', creatorB)
      .expect(404)
      .expect('Cache-Control', 'no-store')
      .expect((res) => {
        expect(res.body).toMatchObject({ code: 'PAGE_NOT_FOUND' });
      });

    repository.favoriteTemplate.mockRejectedValueOnce(
      new FavoriteTemplateUnavailableError(),
    );
    await request(app.getHttpServer())
      .put(`/api/v1/favorites/templates/${templateId}`)
      .set('x-test-user', creatorA)
      .expect(404)
      .expect('Cache-Control', 'no-store')
      .expect((res) => {
        expect(res.body).toMatchObject({ code: 'TEMPLATE_UNAVAILABLE' });
      });

    repository.favoritePage.mockRejectedValueOnce(
      new FavoritesLimitReachedError('page', 200),
    );
    await request(app.getHttpServer())
      .put(`/api/v1/favorites/pages/${pageId}`)
      .set('x-test-user', creatorA)
      .expect(409)
      .expect('Cache-Control', 'no-store')
      .expect((res) => {
        expect(res.body).toMatchObject({ code: 'FAVORITES_LIMIT_REACHED' });
      });

    repository.favoriteTemplate.mockRejectedValueOnce(
      new FavoriteCreatorUnavailableError(),
    );
    await request(app.getHttpServer())
      .put(`/api/v1/favorites/templates/${templateId}`)
      .set('x-test-user', creatorA)
      .expect(403)
      .expect('Cache-Control', 'no-store')
      .expect((res) => {
        expect(res.body).toMatchObject({ code: 'ACCOUNT_DISABLED' });
      });
  });

  it('supports idempotent PUT (200) and DELETE (204) mutations', async () => {
    const favoritedAt = new Date('2026-12-08T07:10:00.000Z');
    repository.favoritePage.mockResolvedValue({
      favorited: true,
      pageId,
      favoritedAt,
    });
    repository.unfavoritePage.mockResolvedValue(undefined);
    repository.favoriteTemplate.mockResolvedValue({
      favorited: true,
      templateId,
      favoritedAt,
    });
    repository.unfavoriteTemplate.mockResolvedValue(undefined);

    await request(app.getHttpServer())
      .put(`/api/v1/favorites/pages/${pageId}`)
      .set('x-test-user', creatorA)
      .expect(200)
      .expect('Cache-Control', 'no-store')
      .expect({
        favorited: true,
        pageId,
        favoritedAt: favoritedAt.toISOString(),
      });

    await request(app.getHttpServer())
      .delete(`/api/v1/favorites/pages/${pageId}`)
      .set('x-test-user', creatorA)
      .expect(204)
      .expect('Cache-Control', 'no-store');

    await request(app.getHttpServer())
      .put(`/api/v1/favorites/templates/${templateId}`)
      .set('x-test-user', creatorA)
      .expect(200)
      .expect('Cache-Control', 'no-store')
      .expect({
        favorited: true,
        templateId,
        favoritedAt: favoritedAt.toISOString(),
      });

    await request(app.getHttpServer())
      .delete(`/api/v1/favorites/templates/${templateId}`)
      .set('x-test-user', creatorA)
      .expect(204)
      .expect('Cache-Control', 'no-store');
  });

  it('enforces the 60/min favoritesWrites rate limit before repository calls and fails closed on store outage', async () => {
    const favoritedAt = new Date('2026-12-08T07:10:00.000Z');
    repository.favoritePage.mockResolvedValue({
      favorited: true,
      pageId,
      favoritedAt,
    });

    for (let i = 0; i < rateLimitPolicies.favoritesWrites.limit; i++) {
      await request(app.getHttpServer())
        .put(`/api/v1/favorites/pages/${pageId}`)
        .set('x-test-user', creatorA)
        .expect(200);
    }

    favoritePageMock.mockClear();

    const limitedRes = await request(app.getHttpServer())
      .put(`/api/v1/favorites/pages/${pageId}`)
      .set('x-test-user', creatorA)
      .expect(429)
      .expect('Cache-Control', 'no-store');

    expect(Number(limitedRes.headers['retry-after'])).toBeGreaterThanOrEqual(1);
    const limitedBody = limitedRes.body as {
      code?: string;
      details?: { retryAfterSeconds?: number };
    };
    expect(limitedBody.code).toBe('RATE_LIMITED');
    expect(limitedBody.details?.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    expect(favoritePageMock).not.toHaveBeenCalled();

    rateLimitStore = {
      checkAvailability: () => Promise.reject(new Error('redis down')),
      consume: () => Promise.reject(new Error('redis down')),
    };

    await request(app.getHttpServer())
      .delete(`/api/v1/favorites/pages/${pageId}`)
      .set('x-test-user', creatorB)
      .expect(503)
      .expect('Cache-Control', 'no-store')
      .expect((res) => {
        expect(res.body).toMatchObject({ code: 'RATE_LIMIT_UNAVAILABLE' });
      });
    expect(unfavoritePageMock).not.toHaveBeenCalled();
  });

  it('AC-2 AC-5 validates remaining UUID params, size bounds, defaults, and cursor forwarding', async () => {
    const cursorTime = new Date('2026-12-08T07:00:00.123Z');
    const encodedCursor = encodeFavoriteCursor({
      createdAt: cursorTime,
      id: favoriteRowId,
    });
    repository.listFavoritePages.mockResolvedValue({
      items: [],
      nextCursor: null,
    });
    repository.listFavoriteTemplates.mockResolvedValue({
      items: [],
      nextCursor: null,
    });

    await request(app.getHttpServer())
      .delete('/api/v1/favorites/pages/not-a-uuid')
      .set('x-test-user', creatorA)
      .expect(422)
      .expect('Cache-Control', 'no-store')
      .expect((res) => {
        expect(res.body).toMatchObject({ code: 'VALIDATION_FAILED' });
      });

    await request(app.getHttpServer())
      .put('/api/v1/favorites/templates/not-a-uuid')
      .set('x-test-user', creatorA)
      .expect(422)
      .expect('Cache-Control', 'no-store')
      .expect((res) => {
        expect(res.body).toMatchObject({ code: 'VALIDATION_FAILED' });
      });

    await request(app.getHttpServer())
      .delete('/api/v1/favorites/templates/not-a-uuid')
      .set('x-test-user', creatorA)
      .expect(422)
      .expect('Cache-Control', 'no-store')
      .expect((res) => {
        expect(res.body).toMatchObject({ code: 'VALIDATION_FAILED' });
      });

    await request(app.getHttpServer())
      .get('/api/v1/favorites/pages?size=0')
      .set('x-test-user', creatorA)
      .expect(422)
      .expect('Cache-Control', 'no-store')
      .expect((res) => {
        expect(res.body).toMatchObject({ code: 'VALIDATION_FAILED' });
      });

    await request(app.getHttpServer())
      .get(`/api/v1/favorites/pages?cursor=${encodedCursor}`)
      .set('x-test-user', creatorA)
      .expect(200)
      .expect('Cache-Control', 'no-store');

    expect(listFavoritePagesMock).toHaveBeenCalledWith({
      creatorId: creatorA,
      size: 20,
      cursor: { createdAt: cursorTime, id: favoriteRowId },
    });

    await request(app.getHttpServer())
      .get(`/api/v1/favorites/templates?cursor=${encodedCursor}&size=15`)
      .set('x-test-user', creatorA)
      .expect(200)
      .expect('Cache-Control', 'no-store');

    expect(listFavoriteTemplatesMock).toHaveBeenCalledWith({
      creatorId: creatorA,
      size: 15,
      cursor: { createdAt: cursorTime, id: favoriteRowId },
    });
  });

  it('AC-2 keeps Cache-Control: no-store on unexpected 500 errors without leaking internal details', async () => {
    repository.getFavoriteIds.mockRejectedValueOnce(
      new Error('sensitive database connection string'),
    );

    await request(app.getHttpServer())
      .get('/api/v1/favorites/ids')
      .set('x-test-user', creatorA)
      .expect(500)
      .expect('Cache-Control', 'no-store')
      .expect((res) => {
        expect(res.body).toMatchObject({ code: 'INTERNAL_SERVER_ERROR' });
        expect(JSON.stringify(res.body)).not.toContain(
          'sensitive database connection string',
        );
      });
  });

  it('AC-4 isolates favoritesWrites rate limits per creator across page and template mutations', async () => {
    repository.unfavoriteTemplate.mockResolvedValue(undefined);
    repository.favoriteTemplate.mockResolvedValue({
      favorited: true,
      templateId,
      favoritedAt: new Date('2026-12-08T07:10:00.000Z'),
    });

    for (let i = 0; i < rateLimitPolicies.favoritesWrites.limit; i++) {
      await request(app.getHttpServer())
        .delete(`/api/v1/favorites/templates/${templateId}`)
        .set('x-test-user', creatorA)
        .expect(204);
    }

    await request(app.getHttpServer())
      .put(`/api/v1/favorites/templates/${templateId}`)
      .set('x-test-user', creatorA)
      .expect(429)
      .expect('Cache-Control', 'no-store');

    await request(app.getHttpServer())
      .put(`/api/v1/favorites/templates/${templateId}`)
      .set('x-test-user', creatorB)
      .expect(200)
      .expect('Cache-Control', 'no-store');
  });
});
