import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import axios, {
  AxiosError,
  AxiosHeaders,
  CanceledError,
  type InternalAxiosRequestConfig,
} from "axios";
import {
  FAVORITE_PAGE_LIMIT,
  FAVORITE_TEMPLATE_LIMIT,
  favoriteCursorPayloadSchema,
  favoriteIdsResponseSchema,
  favoriteListQuerySchema,
} from "@letterly/contracts/favorites";
import { apiClient } from "../../lib/api/transport";
import { createSignInPath, parseSafeReturnPath } from "../../lib/return-path";
import { formatRelativeDate } from "../pages/dashboard/format-relative-date";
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
import { normalizeFavoritesTab } from "./favorites-tab";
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

test("AC-7 normalizeFavoritesTab defaults omitted, null, and unknown tabs to pages", () => {
  assert.equal(normalizeFavoritesTab(undefined), "pages");
  assert.equal(normalizeFavoritesTab(null), "pages");
  assert.equal(normalizeFavoritesTab(""), "pages");
  assert.equal(normalizeFavoritesTab("unknown"), "pages");
  assert.equal(normalizeFavoritesTab("TEMPLATES"), "pages");
  assert.equal(normalizeFavoritesTab("templates"), "templates");
});

test("AC-7 formatRelativeDate handles invalid dates, future clocks, and every relative unit", () => {
  const now = Date.parse("2026-12-08T12:00:00.000Z");
  assert.equal(formatRelativeDate("not-a-date", now), "Unknown date");
  assert.equal(formatRelativeDate("2026-12-08T12:05:00.000Z", now), "just now");
  assert.equal(formatRelativeDate("2026-12-08T12:00:00.000Z", now), "just now");
  assert.equal(
    formatRelativeDate("2026-12-08T11:59:30.000Z", now),
    "30 seconds ago",
  );
  assert.equal(
    formatRelativeDate("2026-12-08T11:55:00.000Z", now),
    "5 minutes ago",
  );
  assert.equal(
    formatRelativeDate("2026-12-08T09:00:00.000Z", now),
    "3 hours ago",
  );
  assert.equal(
    formatRelativeDate("2026-12-06T12:00:00.000Z", now),
    "2 days ago",
  );
  assert.equal(
    formatRelativeDate("2026-10-08T12:00:00.000Z", now),
    "2 months ago",
  );
  assert.equal(
    formatRelativeDate("2025-12-08T12:00:00.000Z", now),
    "1 year ago",
  );
});

test("AC-2 AC-4 favorites contracts enforce list bounds, strict cursors, and ID caps", () => {
  assert.deepEqual(favoriteListQuerySchema.parse({}), { size: 20 });
  assert.throws(() => favoriteListQuerySchema.parse({ size: 0 }));
  assert.throws(() => favoriteListQuerySchema.parse({ size: 51 }));

  assert.throws(() =>
    favoriteCursorPayloadSchema.parse({
      version: 1,
      createdAt: "2026-12-08T07:00:00.000Z",
      id: pageIdA,
      unexpected: true,
    }),
  );

  const overPageCap = Array.from(
    { length: FAVORITE_PAGE_LIMIT + 1 },
    () => pageIdA,
  );
  const overTemplateCap = Array.from(
    { length: FAVORITE_TEMPLATE_LIMIT + 1 },
    () => templateIdA,
  );
  assert.throws(() =>
    favoriteIdsResponseSchema.parse({ pageIds: overPageCap, templateIds: [] }),
  );
  assert.throws(() =>
    favoriteIdsResponseSchema.parse({
      pageIds: [],
      templateIds: overTemplateCap,
    }),
  );
});

test("AC-4 AC-9 favorites API maps 429 and 503 errors on DELETE and rejects invalid list sizes client side", async () => {
  let calls = 0;
  apiClient.defaults.adapter = async () => {
    calls++;
    throw new Error("should not execute");
  };
  await assert.rejects(listFavoritePages({ size: 51 }));
  await assert.rejects(listFavoriteTemplates({ size: 0 }));
  assert.equal(calls, 0);

  apiClient.defaults.adapter = async (config) => {
    if (config.url?.includes("/pages/")) {
      throw new AxiosError(
        "Too Many Requests",
        "ERR_BAD_REQUEST",
        config,
        undefined,
        {
          config,
          headers: new AxiosHeaders({ "retry-after": "30" }),
          status: 429,
          statusText: "Too Many Requests",
          data: {
            statusCode: 429,
            code: "RATE_LIMITED",
            message: "Too many favorite updates.",
            details: { retryAfterSeconds: 30 },
            requestId,
          },
        },
      );
    }
    throw new AxiosError(
      "Service Unavailable",
      "ERR_BAD_RESPONSE",
      config,
      undefined,
      {
        config,
        headers: new AxiosHeaders(),
        status: 503,
        statusText: "Service Unavailable",
        data: {
          statusCode: 503,
          code: "RATE_LIMIT_UNAVAILABLE",
          message: "Rate limiting is temporarily unavailable.",
          requestId,
        },
      },
    );
  };

  await assert.rejects(unfavoritePage(pageIdA), {
    name: "WebApiError",
    statusCode: 429,
    code: "RATE_LIMITED",
  });
  await assert.rejects(unfavoriteTemplate(templateIdA), {
    name: "WebApiError",
    statusCode: 503,
    code: "RATE_LIMIT_UNAVAILABLE",
  });
});

test("AC-9 optimistic ID and infinite list helpers handle undefined caches, deduplication, and idempotent restore", () => {
  const fromEmpty = applyOptimisticIdsUpdate(undefined, {
    targetType: "template",
    targetId: templateIdA,
    nextFavorited: true,
  });
  assert.deepEqual(fromEmpty, { pageIds: [], templateIds: [templateIdA] });

  const deduped = applyOptimisticIdsUpdate(fromEmpty, {
    targetType: "template",
    targetId: templateIdA,
    nextFavorited: true,
  });
  assert.deepEqual(deduped.templateIds, [templateIdA]);

  assert.equal(
    rollbackIdsUpdate(
      undefined,
      { targetType: "template", targetId: templateIdA, nextFavorited: true },
      false,
      -1,
    ),
    undefined,
  );
  const rolledBackNewStar = rollbackIdsUpdate(
    deduped,
    { targetType: "template", targetId: templateIdA, nextFavorited: true },
    false,
    -1,
  );
  assert.deepEqual(rolledBackNewStar?.templateIds, []);

  const infiniteList = {
    pageParams: [undefined],
    pages: [{ items: [{ id: pageIdA }], nextCursor: null }],
  };
  assert.equal(
    removeItemFromInfiniteList(undefined, pageIdA).nextData,
    undefined,
  );
  assert.equal(
    removeItemFromInfiniteList(infiniteList, pageIdB).removed,
    undefined,
  );
  // Restoring an already present item does not duplicate it
  const alreadyThere = restoreItemInInfiniteList(infiniteList, {
    pageIndex: 0,
    itemIndex: 0,
    item: { id: pageIdA },
  });
  assert.equal(alreadyThere, infiniteList);
});
