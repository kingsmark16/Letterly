import {
  favoriteIdsResponseSchema,
  favoritePageMutationResponseSchema,
  favoritePagesListResponseSchema,
  favoriteTemplateMutationResponseSchema,
  favoriteTemplatesListResponseSchema,
  type FavoriteIdsResponse,
  type FavoritePageMutationResponse,
  type FavoritePagesListResponse,
  type FavoriteTemplateMutationResponse,
  type FavoriteTemplatesListResponse,
} from '@letterly/contracts/favorites';
import { resolveTemplate } from '@letterly/templates';
import type { FavoriteCursor } from '../domain/favorites.types';
import { FavoriteTemplateUnavailableError } from './favorites.errors';
import type { FavoritesRepository } from './favorites.repository';

export class FavoritesService {
  constructor(private readonly repository: FavoritesRepository) {}

  async getIds(creatorId: string): Promise<FavoriteIdsResponse> {
    const result = await this.repository.getFavoriteIds(creatorId);
    return favoriteIdsResponseSchema.parse(result);
  }

  async listPages(input: {
    creatorId: string;
    size: number;
    cursor: FavoriteCursor | null;
    encodeCursor: (cursor: FavoriteCursor) => string;
  }): Promise<FavoritePagesListResponse> {
    const result = await this.repository.listFavoritePages({
      creatorId: input.creatorId,
      size: input.size,
      cursor: input.cursor,
    });

    return favoritePagesListResponseSchema.parse({
      items: result.items.map((item) => ({
        id: item.id,
        recipientLabel: item.recipientLabel,
        status: item.status,
        contentVersion: item.contentVersion,
        ...(item.preview ? { preview: item.preview } : {}),
        template: item.template,
        createdAt: item.createdAt.toISOString(),
        updatedAt: item.updatedAt.toISOString(),
        favoritedAt: item.favoritedAt.toISOString(),
      })),
      nextCursor: result.nextCursor
        ? input.encodeCursor(result.nextCursor)
        : null,
    });
  }

  async listTemplates(input: {
    creatorId: string;
    size: number;
    cursor: FavoriteCursor | null;
    encodeCursor: (cursor: FavoriteCursor) => string;
  }): Promise<FavoriteTemplatesListResponse> {
    const result = await this.repository.listFavoriteTemplates({
      creatorId: input.creatorId,
      size: input.size,
      cursor: input.cursor,
    });

    return favoriteTemplatesListResponseSchema.parse({
      items: result.items.map((item) => {
        const entry = resolveTemplate({
          registryKey: item.currentVersion.registryKey,
          rendererKey: item.key,
          version: item.currentVersion.version,
        });
        if (!entry) {
          throw new FavoriteTemplateUnavailableError();
        }

        return {
          id: item.id,
          categoryKey: item.categoryKey,
          categoryName: item.categoryName,
          key: item.key,
          name: item.name,
          description: item.description,
          displayOrder: item.displayOrder,
          currentVersion: {
            id: item.currentVersion.id,
            version: item.currentVersion.version,
            capabilities: [...entry.capabilities],
            audioCapability: entry.audioCapability,
          },
          favoritedAt: item.favoritedAt.toISOString(),
        };
      }),
      nextCursor: result.nextCursor
        ? input.encodeCursor(result.nextCursor)
        : null,
    });
  }

  async favoritePage(input: {
    creatorId: string;
    pageId: string;
  }): Promise<FavoritePageMutationResponse> {
    const result = await this.repository.favoritePage(input);
    return favoritePageMutationResponseSchema.parse({
      favorited: result.favorited,
      pageId: result.pageId,
      favoritedAt: result.favoritedAt.toISOString(),
    });
  }

  async unfavoritePage(input: {
    creatorId: string;
    pageId: string;
  }): Promise<void> {
    await this.repository.unfavoritePage(input);
  }

  async favoriteTemplate(input: {
    creatorId: string;
    templateId: string;
  }): Promise<FavoriteTemplateMutationResponse> {
    const result = await this.repository.favoriteTemplate(input);
    return favoriteTemplateMutationResponseSchema.parse({
      favorited: result.favorited,
      templateId: result.templateId,
      favoritedAt: result.favoritedAt.toISOString(),
    });
  }

  async unfavoriteTemplate(input: {
    creatorId: string;
    templateId: string;
  }): Promise<void> {
    await this.repository.unfavoriteTemplate(input);
  }
}
