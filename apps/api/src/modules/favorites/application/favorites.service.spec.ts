import { jest } from '@jest/globals';
import { FavoritesService } from './favorites.service';
import type { FavoritesRepository } from './favorites.repository';
import { FavoriteTemplateUnavailableError } from './favorites.errors';

const pageId = '11111111-1111-4111-8111-111111111111';
const templateId = '22222222-2222-4222-8222-222222222222';
const templateVersionId = '33333333-3333-4333-8333-333333333333';
const favoriteRowId = '44444444-4444-4444-8444-444444444444';

function createRepositoryMock(): jest.Mocked<FavoritesRepository> {
  return {
    getFavoriteIds: jest.fn<FavoritesRepository['getFavoriteIds']>(),
    listFavoritePages: jest.fn<FavoritesRepository['listFavoritePages']>(),
    listFavoriteTemplates:
      jest.fn<FavoritesRepository['listFavoriteTemplates']>(),
    favoritePage: jest.fn<FavoritesRepository['favoritePage']>(),
    unfavoritePage: jest.fn<FavoritesRepository['unfavoritePage']>(),
    favoriteTemplate: jest.fn<FavoritesRepository['favoriteTemplate']>(),
    unfavoriteTemplate: jest.fn<FavoritesRepository['unfavoriteTemplate']>(),
  };
}

describe('FavoritesService', () => {
  it('returns validated page and template IDs', async () => {
    const getFavoriteIds = jest.fn<FavoritesRepository['getFavoriteIds']>();
    getFavoriteIds.mockResolvedValue({
      pageIds: [pageId],
      templateIds: [templateId],
    });
    const repository = createRepositoryMock();
    repository.getFavoriteIds = getFavoriteIds;
    const service = new FavoritesService(repository);

    const result = await service.getIds('creator-1');

    expect(result).toEqual({
      pageIds: [pageId],
      templateIds: [templateId],
    });
    expect(getFavoriteIds).toHaveBeenCalledWith('creator-1');
  });

  it('serializes favorited pages with favoritedAt and encoded nextCursor', async () => {
    const repository = createRepositoryMock();
    const createdAt = new Date('2026-12-01T10:00:00.000Z');
    const updatedAt = new Date('2026-12-02T10:00:00.000Z');
    const favoritedAt = new Date('2026-12-08T07:00:00.123Z');
    repository.listFavoritePages.mockResolvedValue({
      items: [
        {
          id: pageId,
          recipientLabel: 'For Mia',
          status: 'ARCHIVED',
          contentVersion: 3,
          preview: { title: 'My archived keepsake' },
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
    const service = new FavoritesService(repository);

    const result = await service.listPages({
      creatorId: 'creator-1',
      size: 20,
      cursor: null,
      encodeCursor: (cursor) => `cursor:${cursor.id}`,
    });

    expect(result).toEqual({
      items: [
        {
          id: pageId,
          recipientLabel: 'For Mia',
          status: 'ARCHIVED',
          contentVersion: 3,
          preview: { title: 'My archived keepsake' },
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
      nextCursor: `cursor:${favoriteRowId}`,
    });
  });

  it('hydrates favorited templates with registry capabilities, categoryName, and favoritedAt', async () => {
    const repository = createRepositoryMock();
    const favoritedAt = new Date('2026-12-08T07:00:00.000Z');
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
    const service = new FavoritesService(repository);

    const result = await service.listTemplates({
      creatorId: 'creator-1',
      size: 20,
      cursor: null,
      encodeCursor: () => 'unused',
    });

    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({
      id: templateId,
      categoryKey: 'confession',
      categoryName: 'Confession',
      key: 'secret-letter',
      name: 'Secret Letter',
      favoritedAt: favoritedAt.toISOString(),
      currentVersion: {
        id: templateVersionId,
        version: 1,
      },
    });
    expect(result.items[0]?.currentVersion.capabilities.length).toBeGreaterThan(
      0,
    );
    expect(result.nextCursor).toBeNull();
  });

  it('fails closed if a repository template row is absent from the trusted registry', async () => {
    const repository = createRepositoryMock();
    repository.listFavoriteTemplates.mockResolvedValue({
      items: [
        {
          id: templateId,
          categoryKey: 'confession',
          categoryName: 'Confession',
          key: 'missing-template',
          name: 'Missing',
          description: null,
          displayOrder: 1,
          currentVersion: {
            id: templateVersionId,
            version: 1,
            registryKey: 'confession.missing-template',
          },
          favoritedAt: new Date('2026-12-08T07:00:00.000Z'),
        },
      ],
      nextCursor: null,
    });
    const service = new FavoritesService(repository);

    await expect(
      service.listTemplates({
        creatorId: 'creator-1',
        size: 20,
        cursor: null,
        encodeCursor: () => 'unused',
      }),
    ).rejects.toBeInstanceOf(FavoriteTemplateUnavailableError);
  });

  it('serializes page and template favorite mutations', async () => {
    const repository = createRepositoryMock();
    const favoritedAt = new Date('2026-12-08T07:05:00.000Z');
    repository.favoritePage.mockResolvedValue({
      favorited: true,
      pageId,
      favoritedAt,
    });
    repository.favoriteTemplate.mockResolvedValue({
      favorited: true,
      templateId,
      favoritedAt,
    });
    const service = new FavoritesService(repository);

    await expect(
      service.favoritePage({ creatorId: 'creator-1', pageId }),
    ).resolves.toEqual({
      favorited: true,
      pageId,
      favoritedAt: favoritedAt.toISOString(),
    });

    await expect(
      service.favoriteTemplate({ creatorId: 'creator-1', templateId }),
    ).resolves.toEqual({
      favorited: true,
      templateId,
      favoritedAt: favoritedAt.toISOString(),
    });
  });
});
