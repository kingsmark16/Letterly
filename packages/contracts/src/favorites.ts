import { z } from "zod";
import { templateCatalogSummarySchema } from "@letterly/contracts/catalog";
import { pageSummarySchema } from "@letterly/contracts/pages";

const uuidSchema = z.string().uuid();
const timestampSchema = z.string().datetime({
  offset: true,
});

export const FAVORITE_PAGE_LIMIT = 200;
export const FAVORITE_TEMPLATE_LIMIT = 100;

export const favoritePageIdParamsSchema = z.object({
  pageId: uuidSchema,
});

export const favoriteTemplateIdParamsSchema = z.object({
  templateId: uuidSchema,
});

export const favoriteListQuerySchema = z.object({
  cursor: z.string().min(1).optional(),
  size: z.coerce.number().int().min(1).max(50).default(20),
});

export const favoriteCursorPayloadSchema = z
  .object({
    version: z.literal(1),
    createdAt: timestampSchema,
    id: uuidSchema,
  })
  .strict();

export const favoriteIdsResponseSchema = z.object({
  pageIds: z.array(uuidSchema).max(FAVORITE_PAGE_LIMIT),
  templateIds: z.array(uuidSchema).max(FAVORITE_TEMPLATE_LIMIT),
});

export const favoritePageItemSchema = pageSummarySchema.extend({
  favoritedAt: timestampSchema,
});

export const favoritePagesListResponseSchema = z.object({
  items: z.array(favoritePageItemSchema).max(50),
  nextCursor: z.string().max(512).nullable(),
});

export const favoriteTemplateItemSchema = templateCatalogSummarySchema.extend({
  categoryName: z.string().min(1),
  favoritedAt: timestampSchema,
});

export const favoriteTemplatesListResponseSchema = z.object({
  items: z.array(favoriteTemplateItemSchema).max(50),
  nextCursor: z.string().max(512).nullable(),
});

export const favoritePageMutationResponseSchema = z.object({
  favorited: z.literal(true),
  pageId: uuidSchema,
  favoritedAt: timestampSchema,
});

export const favoriteTemplateMutationResponseSchema = z.object({
  favorited: z.literal(true),
  templateId: uuidSchema,
  favoritedAt: timestampSchema,
});

export type FavoritePageIdParams = z.infer<typeof favoritePageIdParamsSchema>;
export type FavoriteTemplateIdParams = z.infer<
  typeof favoriteTemplateIdParamsSchema
>;
export type FavoriteListQuery = z.infer<typeof favoriteListQuerySchema>;
export type FavoriteCursorPayload = z.infer<typeof favoriteCursorPayloadSchema>;
export type FavoriteIdsResponse = z.infer<typeof favoriteIdsResponseSchema>;
export type FavoritePageItem = z.infer<typeof favoritePageItemSchema>;
export type FavoritePagesListResponse = z.infer<
  typeof favoritePagesListResponseSchema
>;
export type FavoriteTemplateItem = z.infer<typeof favoriteTemplateItemSchema>;
export type FavoriteTemplatesListResponse = z.infer<
  typeof favoriteTemplatesListResponseSchema
>;
export type FavoritePageMutationResponse = z.infer<
  typeof favoritePageMutationResponseSchema
>;
export type FavoriteTemplateMutationResponse = z.infer<
  typeof favoriteTemplateMutationResponseSchema
>;
