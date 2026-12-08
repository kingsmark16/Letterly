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
        findMany: jest.fn<() => Promise<unknown[]>>().mockResolvedValue([]),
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
});
