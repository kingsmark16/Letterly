import type {
  FavoriteCursor,
  FavoriteIdsResult,
  FavoritePageMutationResult,
  FavoritePagesListResult,
  FavoriteTemplateMutationResult,
  FavoriteTemplatesListResult,
} from '../domain/favorites.types';

export const FAVORITES_REPOSITORY = Symbol('FAVORITES_REPOSITORY');

export interface ListFavoritesInput {
  creatorId: string;
  size: number;
  cursor: FavoriteCursor | null;
}

export interface FavoritesRepository {
  getFavoriteIds(creatorId: string): Promise<FavoriteIdsResult>;
  listFavoritePages(
    input: ListFavoritesInput,
  ): Promise<FavoritePagesListResult>;
  listFavoriteTemplates(
    input: ListFavoritesInput,
  ): Promise<FavoriteTemplatesListResult>;
  favoritePage(input: {
    creatorId: string;
    pageId: string;
  }): Promise<FavoritePageMutationResult>;
  unfavoritePage(input: { creatorId: string; pageId: string }): Promise<void>;
  favoriteTemplate(input: {
    creatorId: string;
    templateId: string;
  }): Promise<FavoriteTemplateMutationResult>;
  unfavoriteTemplate(input: {
    creatorId: string;
    templateId: string;
  }): Promise<void>;
}
