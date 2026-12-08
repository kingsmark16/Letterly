import axios from "axios";
import {
  favoriteIdsResponseSchema,
  favoriteListQuerySchema,
  favoritePageIdParamsSchema,
  favoritePageMutationResponseSchema,
  favoritePagesListResponseSchema,
  favoriteTemplateIdParamsSchema,
  favoriteTemplateMutationResponseSchema,
  favoriteTemplatesListResponseSchema,
  type FavoriteIdsResponse,
  type FavoriteListQuery,
  type FavoritePageMutationResponse,
  type FavoritePagesListResponse,
  type FavoriteTemplateMutationResponse,
  type FavoriteTemplatesListResponse,
} from "@letterly/contracts/favorites";
import { toWebApiError, WebApiError } from "../../../lib/api/errors";
import {
  apiClient,
  request,
  type ApiReadOptions,
} from "../../../lib/api/transport";

export async function getFavoriteIds(
  options: ApiReadOptions = {},
): Promise<FavoriteIdsResponse> {
  return request(
    () => apiClient.get("/favorites/ids", { signal: options.signal }),
    favoriteIdsResponseSchema,
  );
}

export async function listFavoritePages(
  input: Partial<Pick<FavoriteListQuery, "cursor" | "size">> = {},
  options: ApiReadOptions = {},
): Promise<FavoritePagesListResponse> {
  const params = favoriteListQuerySchema.parse(input);
  return request(
    () =>
      apiClient.get("/favorites/pages", {
        params,
        signal: options.signal,
      }),
    favoritePagesListResponseSchema,
  );
}

export async function listFavoriteTemplates(
  input: Partial<Pick<FavoriteListQuery, "cursor" | "size">> = {},
  options: ApiReadOptions = {},
): Promise<FavoriteTemplatesListResponse> {
  const params = favoriteListQuerySchema.parse(input);
  return request(
    () =>
      apiClient.get("/favorites/templates", {
        params,
        signal: options.signal,
      }),
    favoriteTemplatesListResponseSchema,
  );
}

export async function favoritePage(
  pageId: string,
): Promise<FavoritePageMutationResponse> {
  const parsed = favoritePageIdParamsSchema.parse({ pageId });
  return request(
    () =>
      apiClient.put(`/favorites/pages/${encodeURIComponent(parsed.pageId)}`),
    favoritePageMutationResponseSchema,
  );
}

export async function unfavoritePage(pageId: string): Promise<void> {
  const parsed = favoritePageIdParamsSchema.parse({ pageId });
  try {
    await apiClient.delete(
      `/favorites/pages/${encodeURIComponent(parsed.pageId)}`,
    );
  } catch (error: unknown) {
    if (axios.isCancel(error) || error instanceof WebApiError) {
      throw error;
    }
    throw toWebApiError(error);
  }
}

export async function favoriteTemplate(
  templateId: string,
): Promise<FavoriteTemplateMutationResponse> {
  const parsed = favoriteTemplateIdParamsSchema.parse({ templateId });
  return request(
    () =>
      apiClient.put(
        `/favorites/templates/${encodeURIComponent(parsed.templateId)}`,
      ),
    favoriteTemplateMutationResponseSchema,
  );
}

export async function unfavoriteTemplate(templateId: string): Promise<void> {
  const parsed = favoriteTemplateIdParamsSchema.parse({ templateId });
  try {
    await apiClient.delete(
      `/favorites/templates/${encodeURIComponent(parsed.templateId)}`,
    );
  } catch (error: unknown) {
    if (axios.isCancel(error) || error instanceof WebApiError) {
      throw error;
    }
    throw toWebApiError(error);
  }
}
