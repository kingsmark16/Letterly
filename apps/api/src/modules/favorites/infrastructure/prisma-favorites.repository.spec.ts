jest.mock('../../../infrastructure/database/prisma.provider', () => ({
  PRISMA_CLIENT: Symbol.for('letterly.test.prisma'),
}));
jest.mock('@letterly/database', () => ({
  Prisma: {},
}));
import { jest } from '@jest/globals';
import type { PrismaClient } from '@letterly/database';
import {
  FAVORITE_PAGE_LIMIT,
  FAVORITE_TEMPLATE_LIMIT,
} from '@letterly/contracts/favorites';
import {
  FavoriteCreatorUnavailableError,
  FavoritePageNotFoundError,
  FavoritesLimitReachedError,
  FavoriteTemplateUnavailableError,
} from '../application/favorites.errors';
import { PrismaFavoritesRepository } from './prisma-favorites.repository';

const creatorId = 'creator-fav-1';
const pageId = '11111111-1111-4111-8111-111111111111';
const templateId = '22222222-2222-4222-8222-222222222222';
const existingTime = new Date('2026-12-08T07:00:00.123Z');

function createTxMock() {
  return {
    $queryRaw: jest.fn<() => Promise<unknown[]>>().mockResolvedValue([
      {
        id: creatorId,
        role: 'CREATOR',
        moderationStatus: 'ACTIVE',
        deletionRequestedAt: null,
      },
    ]),
    $queryRawUnsafe: jest.fn<() => Promise<unknown[]>>().mockResolvedValue([]),
    page: {
      findFirst: jest.fn<() => Promise<unknown>>(),
      update: jest.fn<() => Promise<unknown>>(),
    },
    creatorFavoritePage: {
      findUnique: jest.fn<() => Promise<unknown>>(),
      count: jest.fn<() => Promise<number>>(),
      create: jest.fn<() => Promise<unknown>>(),
    },
    creatorFavoriteTemplate: {
      findUnique: jest.fn<() => Promise<unknown>>(),
      count: jest.fn<() => Promise<number>>(),
      create: jest.fn<() => Promise<unknown>>(),
    },
  };
}

function createPrismaMock(tx = createTxMock()) {
  return {
    tx,
    client: {
      $transaction: jest.fn((callback: (client: unknown) => unknown) =>
        Promise.resolve(callback(tx)),
      ),
      $queryRawUnsafe: jest
        .fn<() => Promise<unknown[]>>()
        .mockResolvedValue([]),
      creatorFavoritePage: {
        findMany: jest
          .fn<(...args: unknown[]) => Promise<unknown[]>>()
          .mockResolvedValue([]),
        deleteMany: jest
          .fn<() => Promise<{ count: number }>>()
          .mockResolvedValue({ count: 1 }),
      },
      creatorFavoriteTemplate: {
        deleteMany: jest
          .fn<() => Promise<{ count: number }>>()
          .mockResolvedValue({ count: 1 }),
      },
    },
  };
}

describe('PrismaFavoritesRepository', () => {
  it('rejects favoritePage when the locked creator is disabled or pending deletion', async () => {
    const mock = createPrismaMock();
    mock.tx.$queryRaw.mockResolvedValue([
      {
        id: creatorId,
        role: 'CREATOR',
        moderationStatus: 'DISABLED',
        deletionRequestedAt: null,
      },
    ]);
    const repository = new PrismaFavoritesRepository(
      mock.client as unknown as PrismaClient,
    );

    await expect(
      repository.favoritePage({ creatorId, pageId }),
    ).rejects.toBeInstanceOf(FavoriteCreatorUnavailableError);
    expect(mock.tx.page.findFirst).not.toHaveBeenCalled();
  });

  it('returns PAGE_NOT_FOUND when the page is missing, non-owned, or pending deletion', async () => {
    const mock = createPrismaMock();
    mock.tx.page.findFirst.mockResolvedValue(null);
    const repository = new PrismaFavoritesRepository(
      mock.client as unknown as PrismaClient,
    );

    await expect(
      repository.favoritePage({ creatorId, pageId }),
    ).rejects.toBeInstanceOf(FavoritePageNotFoundError);
    expect(mock.tx.creatorFavoritePage.create).not.toHaveBeenCalled();
  });

  it('re-stars an already favorited page idempotently even at the 200 cap without touching Page', async () => {
    const mock = createPrismaMock();
    mock.tx.page.findFirst.mockResolvedValue({ id: pageId });
    mock.tx.creatorFavoritePage.findUnique.mockResolvedValue({
      pageId,
      createdAt: existingTime,
    });
    mock.tx.creatorFavoritePage.count.mockResolvedValue(FAVORITE_PAGE_LIMIT);
    const repository = new PrismaFavoritesRepository(
      mock.client as unknown as PrismaClient,
    );

    const result = await repository.favoritePage({ creatorId, pageId });

    expect(result).toEqual({
      favorited: true,
      pageId,
      favoritedAt: existingTime,
    });
    expect(mock.tx.creatorFavoritePage.count).not.toHaveBeenCalled();
    expect(mock.tx.creatorFavoritePage.create).not.toHaveBeenCalled();
    expect(mock.tx.page.update).not.toHaveBeenCalled();
  });

  it('rejects adding page favorite 201 with FavoritesLimitReachedError', async () => {
    const mock = createPrismaMock();
    mock.tx.page.findFirst.mockResolvedValue({ id: pageId });
    mock.tx.creatorFavoritePage.findUnique.mockResolvedValue(null);
    mock.tx.creatorFavoritePage.count.mockResolvedValue(FAVORITE_PAGE_LIMIT);
    const repository = new PrismaFavoritesRepository(
      mock.client as unknown as PrismaClient,
    );

    await expect(
      repository.favoritePage({ creatorId, pageId }),
    ).rejects.toBeInstanceOf(FavoritesLimitReachedError);
    expect(mock.tx.creatorFavoritePage.create).not.toHaveBeenCalled();
  });

  it('creates a new page favorite cleanly under cap without mutating Page', async () => {
    const mock = createPrismaMock();
    mock.tx.page.findFirst.mockResolvedValue({ id: pageId });
    mock.tx.creatorFavoritePage.findUnique.mockResolvedValue(null);
    mock.tx.creatorFavoritePage.count.mockResolvedValue(12);
    mock.tx.creatorFavoritePage.create.mockResolvedValue({
      pageId,
      createdAt: existingTime,
    });
    const repository = new PrismaFavoritesRepository(
      mock.client as unknown as PrismaClient,
    );

    const result = await repository.favoritePage({ creatorId, pageId });

    expect(result).toEqual({
      favorited: true,
      pageId,
      favoritedAt: existingTime,
    });
    expect(mock.tx.creatorFavoritePage.create).toHaveBeenCalledWith({
      data: { creatorId, pageId },
      select: { pageId: true, createdAt: true },
    });
    expect(mock.tx.page.update).not.toHaveBeenCalled();
  });

  it('rejects favoriteTemplate when the 3-way active template predicate finds no match', async () => {
    const mock = createPrismaMock();
    mock.tx.$queryRawUnsafe.mockResolvedValue([]);
    const repository = new PrismaFavoritesRepository(
      mock.client as unknown as PrismaClient,
    );

    await expect(
      repository.favoriteTemplate({ creatorId, templateId }),
    ).rejects.toBeInstanceOf(FavoriteTemplateUnavailableError);
    expect(mock.tx.creatorFavoriteTemplate.create).not.toHaveBeenCalled();
  });

  it('re-stars an already favorited template idempotently even at the 100 cap', async () => {
    const mock = createPrismaMock();
    mock.tx.$queryRawUnsafe.mockResolvedValue([{ id: templateId }]);
    mock.tx.creatorFavoriteTemplate.findUnique.mockResolvedValue({
      templateId,
      createdAt: existingTime,
    });
    mock.tx.creatorFavoriteTemplate.count.mockResolvedValue(
      FAVORITE_TEMPLATE_LIMIT,
    );
    const repository = new PrismaFavoritesRepository(
      mock.client as unknown as PrismaClient,
    );

    const result = await repository.favoriteTemplate({ creatorId, templateId });

    expect(result).toEqual({
      favorited: true,
      templateId,
      favoritedAt: existingTime,
    });
    expect(mock.tx.creatorFavoriteTemplate.count).not.toHaveBeenCalled();
    expect(mock.tx.creatorFavoriteTemplate.create).not.toHaveBeenCalled();
  });

  it('rejects adding template favorite 101 with FavoritesLimitReachedError', async () => {
    const mock = createPrismaMock();
    mock.tx.$queryRawUnsafe.mockResolvedValue([{ id: templateId }]);
    mock.tx.creatorFavoriteTemplate.findUnique.mockResolvedValue(null);
    mock.tx.creatorFavoriteTemplate.count.mockResolvedValue(
      FAVORITE_TEMPLATE_LIMIT,
    );
    const repository = new PrismaFavoritesRepository(
      mock.client as unknown as PrismaClient,
    );

    await expect(
      repository.favoriteTemplate({ creatorId, templateId }),
    ).rejects.toBeInstanceOf(FavoritesLimitReachedError);
  });

  it('scopes unfavoritePage and unfavoriteTemplate deleteMany calls to the caller', async () => {
    const mock = createPrismaMock();
    const repository = new PrismaFavoritesRepository(
      mock.client as unknown as PrismaClient,
    );

    await repository.unfavoritePage({ creatorId, pageId });
    await repository.unfavoriteTemplate({ creatorId, templateId });

    expect(mock.client.creatorFavoritePage.deleteMany).toHaveBeenCalledWith({
      where: { creatorId, pageId },
    });
    expect(mock.client.creatorFavoriteTemplate.deleteMany).toHaveBeenCalledWith(
      {
        where: { creatorId, templateId },
      },
    );
  });

  it('AC-1 AC-4 rejects favoritePage when the locked creator is pending deletion and creates favoriteTemplate cleanly under cap', async () => {
    const deletingMock = createPrismaMock();
    deletingMock.tx.$queryRaw.mockResolvedValue([
      {
        id: creatorId,
        role: 'CREATOR',
        moderationStatus: 'ACTIVE',
        deletionRequestedAt: existingTime,
      },
    ]);
    const deletingRepo = new PrismaFavoritesRepository(
      deletingMock.client as unknown as PrismaClient,
    );

    await expect(
      deletingRepo.favoritePage({ creatorId, pageId }),
    ).rejects.toBeInstanceOf(FavoriteCreatorUnavailableError);
    await expect(
      deletingRepo.favoriteTemplate({ creatorId, templateId }),
    ).rejects.toBeInstanceOf(FavoriteCreatorUnavailableError);

    const createMock = createPrismaMock();
    createMock.tx.$queryRawUnsafe.mockResolvedValue([{ id: templateId }]);
    createMock.tx.creatorFavoriteTemplate.findUnique.mockResolvedValue(null);
    createMock.tx.creatorFavoriteTemplate.count.mockResolvedValue(5);
    createMock.tx.creatorFavoriteTemplate.create.mockResolvedValue({
      templateId,
      createdAt: existingTime,
    });
    const createRepo = new PrismaFavoritesRepository(
      createMock.client as unknown as PrismaClient,
    );

    await expect(
      createRepo.favoriteTemplate({ creatorId, templateId }),
    ).resolves.toEqual({
      favorited: true,
      templateId,
      favoritedAt: existingTime,
    });
  });

  it('AC-5 AC-6 getFavoriteIds applies live page barrier and 3-way active template SQL bounds', async () => {
    const mock = createPrismaMock();
    mock.client.creatorFavoritePage.findMany.mockResolvedValue([{ pageId }]);
    mock.client.$queryRawUnsafe.mockResolvedValue([{ templateId }]);
    const repository = new PrismaFavoritesRepository(
      mock.client as unknown as PrismaClient,
    );

    const result = await repository.getFavoriteIds(creatorId);

    expect(result).toEqual({
      pageIds: [pageId],
      templateIds: [templateId],
    });
    expect(mock.client.creatorFavoritePage.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          creatorId,
          page: {
            creatorId,
            deletionRequestedAt: null,
            creator: { deletionRequestedAt: null },
          },
        },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: FAVORITE_PAGE_LIMIT,
      }),
    );
    const [sql, ...params] = mock.client.$queryRawUnsafe.mock
      .calls[0] as unknown[];
    expect(String(sql)).toContain(`t."status" = 'ACTIVE'`);
    expect(String(sql)).toContain(`c."status" = 'ACTIVE'`);
    expect(String(sql)).toContain('JOIN LATERAL');
    expect(String(sql)).toContain('JOIN unnest');
    expect(params[0]).toBe(creatorId);
    expect(params.at(-1)).toBe(FAVORITE_TEMPLATE_LIMIT);
  });

  it('AC-5 listFavoritePages applies descending keyset cursor pagination and trims overflow rows', async () => {
    const cursorRowId = '44444444-4444-4444-8444-444444444444';
    const firstRowId = '55555555-5555-4555-8555-555555555555';
    const secondRowId = '66666666-6666-4666-8666-666666666666';
    const secondTime = new Date('2026-12-07T07:00:00.000Z');
    const mock = createPrismaMock();
    const basePageRow = {
      id: pageId,
      status: 'PUBLISHED',
      contentVersion: 2,
      content: {
        title: 'For Mia',
        recipientName: 'Mia',
        mainMessage: 'Dear Mia',
        sections: [],
      },
      pageJourney: null,
      createdAt: existingTime,
      updatedAt: existingTime,
      templateVersion: {
        id: '33333333-3333-4333-8333-333333333333',
        version: 1,
        registryKey: 'confession.secret-letter',
        template: {
          id: templateId,
          key: 'secret-letter',
        },
      },
    };
    mock.client.creatorFavoritePage.findMany.mockResolvedValue([
      { id: firstRowId, createdAt: existingTime, page: basePageRow },
      { id: secondRowId, createdAt: secondTime, page: basePageRow },
    ]);
    const repository = new PrismaFavoritesRepository(
      mock.client as unknown as PrismaClient,
    );

    const result = await repository.listFavoritePages({
      creatorId,
      size: 1,
      cursor: { createdAt: existingTime, id: cursorRowId },
    });

    const findManyArgs = mock.client.creatorFavoritePage.findMany.mock
      .calls[0]?.[0] as
      { take?: number; where?: { OR?: unknown[] } } | undefined;
    expect(findManyArgs?.take).toBe(2);
    expect(findManyArgs?.where?.OR).toEqual([
      { createdAt: { lt: existingTime } },
      { createdAt: existingTime, id: { lt: cursorRowId } },
    ]);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.favoritedAt).toEqual(existingTime);
    expect(result.nextCursor).toEqual({
      createdAt: existingTime,
      id: firstRowId,
    });
  });

  it('AC-5 listFavoriteTemplates applies UTC keyset cursor SQL and hydrates categoryName and nextCursor', async () => {
    const cursorRowId = '44444444-4444-4444-8444-444444444444';
    const favRow1 = '55555555-5555-4555-8555-555555555555';
    const favRow2 = '66666666-6666-4666-8666-666666666666';
    const mock = createPrismaMock();
    mock.client.$queryRawUnsafe.mockResolvedValue([
      {
        favoriteId: favRow1,
        favoritedAtIso: '2026-12-08T07:00:00.123Z',
        id: templateId,
        categoryKey: 'confession',
        categoryName: 'Confession',
        key: 'secret-letter',
        name: 'Secret Letter',
        description: 'A heartfelt letter.',
        displayOrder: 1,
        versionId: '33333333-3333-4333-8333-333333333333',
        versionNumber: 1,
        versionRegistryKey: 'confession.secret-letter',
      },
      {
        favoriteId: favRow2,
        favoritedAtIso: '2026-12-07T07:00:00.000Z',
        id: templateId,
        categoryKey: 'confession',
        categoryName: 'Confession',
        key: 'secret-letter',
        name: 'Secret Letter',
        description: 'A heartfelt letter.',
        displayOrder: 1,
        versionId: '33333333-3333-4333-8333-333333333333',
        versionNumber: 1,
        versionRegistryKey: 'confession.secret-letter',
      },
    ]);
    const repository = new PrismaFavoritesRepository(
      mock.client as unknown as PrismaClient,
    );

    const result = await repository.listFavoriteTemplates({
      creatorId,
      size: 1,
      cursor: { createdAt: existingTime, id: cursorRowId },
    });

    const [sql, ...params] = mock.client.$queryRawUnsafe.mock
      .calls[0] as unknown[];
    expect(String(sql)).toContain(`AT TIME ZONE 'UTC'`);
    expect(params).toContain(existingTime.toISOString());
    expect(params).toContain(cursorRowId);
    expect(params.at(-1)).toBe(2);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.categoryName).toBe('Confession');
    expect(result.nextCursor).toEqual({
      createdAt: new Date('2026-12-08T07:00:00.123Z'),
      id: favRow1,
    });
  });
});
