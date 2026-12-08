import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import axios, {
  AxiosError,
  AxiosHeaders,
  CanceledError,
  type InternalAxiosRequestConfig,
} from "axios";
import { apiClient } from "../../lib/api/transport";
import { createSignInPath, parseSafeReturnPath } from "../../lib/return-path";
import {
  favoritePage,
  favoriteTemplate,
  getFavoriteIds,
  listFavoritePages,
  listFavoriteTemplates,
  unfavoritePage,
  unfavoriteTemplate,
} from "./api/favorites-api";
import { favoriteKeys } from "./api/query-keys";
import {
  applyOptimisticIdsUpdate,
  removeItemFromInfiniteList,
  restoreItemInInfiniteList,
  rollbackIdsUpdate,
} from "./hooks/use-favorites";

const pageIdA = "11111111-1111-4111-8111-111111111111";
const pageIdB = "22222222-2222-4222-8222-222222222222";
const templateIdA = "33333333-3333-4333-8333-333333333333";
const requestId = "44444444-4444-4444-8444-444444444444";

const originalAdapter = apiClient.defaults.adapter;
afterEach(() => {
  apiClient.defaults.adapter = originalAdapter;
});

test("parseSafeReturnPath allows /dashboard/favorites and createSignInPath preserves catalog search", () => {
  assert.equal(
    parseSafeReturnPath("/dashboard/favorites"),
    "/dashboard/favorites",
  );
  assert.equal(
    parseSafeReturnPath("/dashboard/favorites?tab=templates"),
    "/dashboard/favorites?tab=templates",
  );
  assert.equal(
    createSignInPath("/templates?category=confession"),
    "/sign-in?returnTo=%2Ftemplates%3Fcategory%3Dconfession",
  );
  assert.equal(parseSafeReturnPath("//evil.example/dashboard/favorites"), "/");
});

test("favoriteKeys scopes IDs and list caches by creatorId", () => {
  assert.deepEqual(favoriteKeys.ids("creator-a"), [
    "favorites",
    "creator-a",
    "ids",
  ]);
  assert.notDeepEqual(
    favoriteKeys.ids("creator-a"),
    favoriteKeys.ids("creator-b"),
  );
  assert.deepEqual(favoriteKeys.pages("creator-a"), [
    "favorites",
    "creator-a",
    "pages",
  ]);
  assert.deepEqual(favoriteKeys.templates("creator-a"), [
    "favorites",
    "creator-a",
    "templates",
  ]);
});

test("getFavoriteIds, listFavoritePages, and listFavoriteTemplates send credentialed requests and validate responses", async () => {
  const captured: InternalAxiosRequestConfig[] = [];
  const signal = new AbortController().signal;
  apiClient.defaults.adapter = async (config) => {
    captured.push(config);
    if (config.url === "/favorites/ids") {
      return {
        config,
        headers: new AxiosHeaders(),
        status: 200,
        statusText: "OK",
        data: { pageIds: [pageIdA], templateIds: [templateIdA] },
      };
    }
    return {
      config,
      headers: new AxiosHeaders(),
      status: 200,
      statusText: "OK",
      data: { items: [], nextCursor: null },
    };
  };

  assert.deepEqual(await getFavoriteIds({ signal }), {
    pageIds: [pageIdA],
    templateIds: [templateIdA],
  });
  assert.deepEqual(await listFavoritePages({ size: 10 }, { signal }), {
    items: [],
    nextCursor: null,
  });
  assert.deepEqual(
    await listFavoriteTemplates({ cursor: "abc", size: 5 }, { signal }),
    { items: [], nextCursor: null },
  );

  assert.equal(captured.length, 3);
  assert.equal(captured[0]?.withCredentials, true);
  assert.equal(captured[0]?.signal, signal);
  assert.deepEqual(captured[1]?.params, { size: 10 });
  assert.deepEqual(captured[2]?.params, { cursor: "abc", size: 5 });
});

test("favorite mutations validate UUIDs client side and map 409/204 responses", async () => {
  let requests = 0;
  apiClient.defaults.adapter = async () => {
    requests++;
    throw new Error("should not run");
  };
  await assert.rejects(favoritePage("not-a-uuid"));
  await assert.rejects(unfavoriteTemplate("not-a-uuid"));
  assert.equal(requests, 0);

  apiClient.defaults.adapter = async (config) => {
    if (config.method === "put" && config.url?.includes("/pages/")) {
      return {
        config,
        headers: new AxiosHeaders(),
        status: 200,
        statusText: "OK",
        data: {
          favorited: true,
          pageId: pageIdA,
          favoritedAt: "2026-12-08T07:00:00.000Z",
        },
      };
    }
    if (config.method === "delete") {
      return {
        config,
        headers: new AxiosHeaders(),
        status: 204,
        statusText: "No Content",
        data: "",
      };
    }
    throw new AxiosError("Conflict", "ERR_BAD_REQUEST", config, undefined, {
      config,
      headers: new AxiosHeaders(),
      status: 409,
      statusText: "Conflict",
      data: {
        statusCode: 409,
        code: "FAVORITES_LIMIT_REACHED",
        message: "You can favorite at most 100 templates",
        requestId,
      },
    });
  };

  assert.deepEqual(await favoritePage(pageIdA), {
    favorited: true,
    pageId: pageIdA,
    favoritedAt: "2026-12-08T07:00:00.000Z",
  });
  await unfavoritePage(pageIdA);
  await assert.rejects(favoriteTemplate(templateIdA), {
    name: "WebApiError",
    statusCode: 409,
    code: "FAVORITES_LIMIT_REACHED",
  });
});

test("getFavoriteIds propagates abort cancellation", async () => {
  const controller = new AbortController();
  let dispatched!: () => void;
  const started = new Promise<void>((resolve) => {
    dispatched = resolve;
  });
  apiClient.defaults.adapter = (config) =>
    new Promise((_resolve, reject) => {
      config.signal?.addEventListener?.(
        "abort",
        () => reject(new CanceledError("canceled")),
        { once: true },
      );
      dispatched();
    });
  const pending = getFavoriteIds({ signal: controller.signal });
  await started;
  controller.abort();
  await assert.rejects(pending, (caught: unknown) => axios.isCancel(caught));
});

test("optimistic ID and infinite list helpers roll back one failed item without clobbering concurrent edits", () => {
  const initialIds = { pageIds: [pageIdA], templateIds: [] };
  const afterUnstarA = applyOptimisticIdsUpdate(initialIds, {
    targetType: "page",
    targetId: pageIdA,
    nextFavorited: false,
  });
  const afterStarB = applyOptimisticIdsUpdate(afterUnstarA, {
    targetType: "page",
    targetId: pageIdB,
    nextFavorited: true,
  });
  assert.deepEqual(afterStarB.pageIds, [pageIdB]);

  const afterRollbackA = rollbackIdsUpdate(
    afterStarB,
    { targetType: "page", targetId: pageIdA, nextFavorited: false },
    true,
    0,
  );
  assert.deepEqual(afterRollbackA?.pageIds, [pageIdA, pageIdB]);

  const infiniteList = {
    pageParams: [undefined],
    pages: [
      {
        items: [{ id: pageIdA }, { id: pageIdB }],
        nextCursor: null,
      },
    ],
  };
  const removed = removeItemFromInfiniteList(infiniteList, pageIdA);
  assert.deepEqual(
    removed.nextData?.pages[0]?.items.map((item) => item.id),
    [pageIdB],
  );
  const restored = restoreItemInInfiniteList(removed.nextData, removed.removed);
  assert.deepEqual(
    restored?.pages[0]?.items.map((item) => item.id),
    [pageIdA, pageIdB],
  );
});
