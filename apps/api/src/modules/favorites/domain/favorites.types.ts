import type {
  PageSummary,
  PageSummaryPreview,
  TemplateSummary,
} from '@letterly/contracts/pages';

export interface FavoriteCursor {
  createdAt: Date;
  id: string;
}

export interface FavoriteIdsResult {
  pageIds: string[];
  templateIds: string[];
}

export interface FavoritePageRecord {
  id: string;
  recipientLabel: string;
  status: PageSummary['status'];
  contentVersion: number;
  preview?: PageSummaryPreview;
  template: TemplateSummary;
  createdAt: Date;
  updatedAt: Date;
  favoritedAt: Date;
}

export interface FavoritePagesListResult {
  items: FavoritePageRecord[];
  nextCursor: FavoriteCursor | null;
}

export interface FavoriteTemplateVersionRecord {
  id: string;
  version: number;
  registryKey: string;
}

export interface FavoriteTemplateRecord {
  id: string;
  categoryKey: string;
  categoryName: string;
  key: string;
  name: string;
  description: string | null;
  displayOrder: number;
  currentVersion: FavoriteTemplateVersionRecord;
  favoritedAt: Date;
}

export interface FavoriteTemplatesListResult {
  items: FavoriteTemplateRecord[];
  nextCursor: FavoriteCursor | null;
}

export interface FavoritePageMutationResult {
  favorited: true;
  pageId: string;
  favoritedAt: Date;
}

export interface FavoriteTemplateMutationResult {
  favorited: true;
  templateId: string;
  favoritedAt: Date;
}
