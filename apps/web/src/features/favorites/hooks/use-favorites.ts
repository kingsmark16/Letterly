"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import type {
  FavoriteIdsResponse,
  FavoritePageItem,
  FavoritePagesListResponse,
  FavoriteTemplateItem,
  FavoriteTemplatesListResponse,
} from "@letterly/contracts/favorites";
import { useEffect, useMemo, useRef } from "react";
import {
  shouldRetryTransientApiRead,
  type WebApiError,
} from "../../../lib/api/errors";
import { useAuthSession } from "../../auth/use-auth-session";
import {
  favoritePage,
  favoriteTemplate,
  getFavoriteIds,
  unfavoritePage,
  unfavoriteTemplate,
} from "../api/favorites-api";
import { favoriteKeys, favoriteToggleMutationKey } from "../api/query-keys";

export type FavoriteTargetType = "page" | "template";

export interface ToggleFavoriteVariables {
  targetType: FavoriteTargetType;
  targetId: string;
  nextFavorited: boolean;
}

interface RemovedListEntry<TItem> {
  pageIndex: number;
  itemIndex: number;
  item: TItem;
}

interface ToggleFavoriteContext {
  creatorId: string;
  wasFavorited: boolean;
  previousIndex: number;
  removedPageEntry?: RemovedListEntry<FavoritePageItem>;
  removedTemplateEntry?: RemovedListEntry<FavoriteTemplateItem>;
}

export function applyOptimisticIdsUpdate(
  current: FavoriteIdsResponse | undefined,
  variables: ToggleFavoriteVariables,
): FavoriteIdsResponse {
  const base: FavoriteIdsResponse = current ?? {
    pageIds: [],
    templateIds: [],
  };
  const key = variables.targetType === "page" ? "pageIds" : "templateIds";
  const list = base[key];
  const nextList = variables.nextFavorited
    ? [variables.targetId, ...list.filter((id) => id !== variables.targetId)]
    : list.filter((id) => id !== variables.targetId);

  return {
    ...base,
    [key]: nextList,
  };
}

export function rollbackIdsUpdate(
  current: FavoriteIdsResponse | undefined,
  variables: ToggleFavoriteVariables,
  wasFavorited: boolean,
  previousIndex: number,
): FavoriteIdsResponse | undefined {
  if (!current) {
    return current;
  }

  const key = variables.targetType === "page" ? "pageIds" : "templateIds";
  const withoutTarget = current[key].filter((id) => id !== variables.targetId);

  if (!wasFavorited) {
    return {
      ...current,
      [key]: withoutTarget,
    };
  }

  const insertIndex = Math.max(
    0,
    Math.min(previousIndex >= 0 ? previousIndex : 0, withoutTarget.length),
  );
  const restored = [...withoutTarget];
  restored.splice(insertIndex, 0, variables.targetId);

  return {
    ...current,
    [key]: restored,
  };
}

export function removeItemFromInfiniteList<
  TPage extends { items: Array<{ id: string }>; nextCursor: string | null },
>(
  data: InfiniteData<TPage> | undefined,
  targetId: string,
): {
  nextData: InfiniteData<TPage> | undefined;
  removed?: RemovedListEntry<TPage["items"][number]>;
} {
  if (!data) {
    return { nextData: data };
  }

  let removed: RemovedListEntry<TPage["items"][number]> | undefined;
  const pages = data.pages.map((page, pageIndex) => {
    const itemIndex = page.items.findIndex((item) => item.id === targetId);
    if (itemIndex === -1) {
      return page;
    }

    const removedItem = page.items[itemIndex];
    if (removedItem) {
      removed = { pageIndex, itemIndex, item: removedItem };
    }

    return {
      ...page,
      items: page.items.filter((item) => item.id !== targetId),
    };
  });

  if (!removed) {
    return { nextData: data };
  }

  return {
    nextData: { ...data, pages },
    removed,
  };
}

export function restoreItemInInfiniteList<
  TPage extends { items: Array<{ id: string }>; nextCursor: string | null },
>(
  data: InfiniteData<TPage> | undefined,
  removed: RemovedListEntry<TPage["items"][number]> | undefined,
): InfiniteData<TPage> | undefined {
  if (!data || !removed) {
    return data;
  }

  const alreadyPresent = data.pages.some((page) =>
    page.items.some((item) => item.id === removed.item.id),
  );
  if (alreadyPresent) {
    return data;
  }

  const targetPageIndex = Math.min(removed.pageIndex, data.pages.length - 1);
  if (targetPageIndex < 0) {
    return data;
  }

  const pages = data.pages.map((page, index) => {
    if (index !== targetPageIndex) {
      return page;
    }

    const insertIndex = Math.max(
      0,
      Math.min(removed.itemIndex, page.items.length),
    );
    const items = [...page.items];
    items.splice(insertIndex, 0, removed.item);
    return { ...page, items };
  });

  return { ...data, pages };
}

export function useFavoriteIds() {
  const session = useAuthSession();
  const queryClient = useQueryClient();
  const creatorId = session.data?.user?.id ?? null;
  const previousCreatorId = useRef<string | null>(null);

  useEffect(() => {
    const previousId = previousCreatorId.current;
    if (previousId && previousId !== creatorId) {
      void queryClient.cancelQueries({
        queryKey: favoriteKeys.forCreator(previousId),
      });
      queryClient.removeQueries({
        queryKey: favoriteKeys.forCreator(previousId),
      });
    }
    previousCreatorId.current = creatorId;
  }, [creatorId, queryClient]);

  const query = useQuery<FavoriteIdsResponse, WebApiError>({
    queryKey: favoriteKeys.ids(creatorId ?? "anonymous"),
    queryFn: ({ signal }) => getFavoriteIds({ signal }),
    enabled: Boolean(creatorId),
    retry: shouldRetryTransientApiRead,
    retryDelay: 250,
    staleTime: 30_000,
  });

  const pageIds = useMemo(
    () => (creatorId ? (query.data?.pageIds ?? []) : []),
    [creatorId, query.data?.pageIds],
  );
  const templateIds = useMemo(
    () => (creatorId ? (query.data?.templateIds ?? []) : []),
    [creatorId, query.data?.templateIds],
  );
  const pageIdSet = useMemo(() => new Set(pageIds), [pageIds]);
  const templateIdSet = useMemo(() => new Set(templateIds), [templateIds]);

  return {
    creatorId,
    session,
    query,
    pageIds,
    templateIds,
    pageIdSet,
    templateIdSet,
  };
}

export function useToggleFavorite(options?: {
  onError?: (error: WebApiError, variables: ToggleFavoriteVariables) => void;
  onSuccess?: (variables: ToggleFavoriteVariables) => void;
}) {
  const session = useAuthSession();
  const queryClient = useQueryClient();
  const creatorId = session.data?.user?.id ?? null;

  return useMutation<
    void,
    WebApiError,
    ToggleFavoriteVariables,
    ToggleFavoriteContext | undefined
  >({
    mutationKey: favoriteToggleMutationKey,
    mutationFn: async (variables) => {
      if (variables.targetType === "page") {
        if (variables.nextFavorited) {
          await favoritePage(variables.targetId);
        } else {
          await unfavoritePage(variables.targetId);
        }
        return;
      }

      if (variables.nextFavorited) {
        await favoriteTemplate(variables.targetId);
      } else {
        await unfavoriteTemplate(variables.targetId);
      }
    },
    onMutate: async (variables) => {
      if (!creatorId) {
        return undefined;
      }

      await queryClient.cancelQueries({
        queryKey: favoriteKeys.forCreator(creatorId),
      });

      const idsKey = favoriteKeys.ids(creatorId);
      const currentIds = queryClient.getQueryData<FavoriteIdsResponse>(idsKey);
      const idArray =
        variables.targetType === "page"
          ? (currentIds?.pageIds ?? [])
          : (currentIds?.templateIds ?? []);
      const previousIndex = idArray.indexOf(variables.targetId);
      const wasFavorited = previousIndex !== -1;

      if (currentIds !== undefined) {
        queryClient.setQueryData<FavoriteIdsResponse>(idsKey, (existing) =>
          existing ? applyOptimisticIdsUpdate(existing, variables) : existing,
        );
      }

      let removedPageEntry: RemovedListEntry<FavoritePageItem> | undefined;
      let removedTemplateEntry:
        RemovedListEntry<FavoriteTemplateItem> | undefined;

      if (!variables.nextFavorited) {
        if (variables.targetType === "page") {
          const pagesKey = favoriteKeys.pages(creatorId);
          const currentPages =
            queryClient.getQueryData<InfiniteData<FavoritePagesListResponse>>(
              pagesKey,
            );
          const updated = removeItemFromInfiniteList(
            currentPages,
            variables.targetId,
          );
          removedPageEntry = updated.removed;
          if (updated.removed) {
            queryClient.setQueryData(pagesKey, updated.nextData);
          }
        } else {
          const templatesKey = favoriteKeys.templates(creatorId);
          const currentTemplates =
            queryClient.getQueryData<
              InfiniteData<FavoriteTemplatesListResponse>
            >(templatesKey);
          const updated = removeItemFromInfiniteList(
            currentTemplates,
            variables.targetId,
          );
          removedTemplateEntry = updated.removed;
          if (updated.removed) {
            queryClient.setQueryData(templatesKey, updated.nextData);
          }
        }
      }

      return {
        creatorId,
        wasFavorited,
        previousIndex,
        removedPageEntry,
        removedTemplateEntry,
      };
    },
    onError: (error, variables, context) => {
      if (context) {
        queryClient.setQueryData<FavoriteIdsResponse>(
          favoriteKeys.ids(context.creatorId),
          (existing) =>
            rollbackIdsUpdate(
              existing,
              variables,
              context.wasFavorited,
              context.previousIndex,
            ),
        );

        if (context.removedPageEntry) {
          queryClient.setQueryData<InfiniteData<FavoritePagesListResponse>>(
            favoriteKeys.pages(context.creatorId),
            (existing) =>
              restoreItemInInfiniteList(existing, context.removedPageEntry),
          );
        }

        if (context.removedTemplateEntry) {
          queryClient.setQueryData<InfiniteData<FavoriteTemplatesListResponse>>(
            favoriteKeys.templates(context.creatorId),
            (existing) =>
              restoreItemInInfiniteList(existing, context.removedTemplateEntry),
          );
        }
      }

      options?.onError?.(error, variables);
    },
    onSuccess: (_data, variables) => {
      options?.onSuccess?.(variables);
    },
    onSettled: (_data, _error, _variables, context) => {
      const targetCreatorId = context?.creatorId ?? creatorId;
      if (!targetCreatorId) {
        return;
      }

      if (
        queryClient.isMutating({ mutationKey: favoriteToggleMutationKey }) <= 1
      ) {
        void queryClient.invalidateQueries({
          queryKey: favoriteKeys.forCreator(targetCreatorId),
        });
      }
    },
  });
}
