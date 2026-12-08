"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LoadingState } from "../../../components/loading-state";
import {
  shouldRetryTransientApiRead,
  type WebApiError,
} from "../../../lib/api/errors";
import { listFavoritePages, listFavoriteTemplates } from "../api/favorites-api";
import { favoriteKeys } from "../api/query-keys";
import { normalizeFavoritesTab, type FavoritesTab } from "../favorites-tab";
import { useFavoriteIds } from "../hooks/use-favorites";
import {
  FavoriteErrorBanner,
  type FavoriteSurfaceError,
} from "./favorite-error-banner";
import styles from "./favorites-workspace.module.css";

const FavoritesPagesPanel = dynamic(
  () =>
    import("./favorites-pages-panel").then((mod) => mod.FavoritesPagesPanel),
  {
    loading: () => (
      <LoadingState
        variant="section"
        hideFooter
        title="Loading favorite pages"
        description="Gathering the pages you starred."
      />
    ),
  },
);

const FavoritesTemplatesPanel = dynamic(
  () =>
    import("./favorites-templates-panel").then(
      (mod) => mod.FavoritesTemplatesPanel,
    ),
  {
    loading: () => (
      <LoadingState
        variant="section"
        hideFooter
        title="Loading favorite templates"
        description="Preparing your bookmarked designs."
      />
    ),
  },
);

const PAGE_SIZE = 20;

export function FavoritesWorkspace({
  initialTab = "pages",
}: {
  initialTab?: FavoritesTab;
}): React.JSX.Element {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlTab = searchParams.get("tab");
  const activeTab =
    urlTab !== null ? normalizeFavoritesTab(urlTab) : initialTab;

  const {
    creatorId,
    session,
    query: idsQuery,
    pageIds,
    templateIds,
  } = useFavoriteIds();
  const hasHydratedIds = Boolean(idsQuery.data);
  const [currentTime, setCurrentTime] = useState(() => Date.now());
  const [announcement, setAnnouncement] = useState("");
  const [favoriteError, setFavoriteError] =
    useState<FavoriteSurfaceError | null>(null);
  const [dismissedIdsErrorAt, setDismissedIdsErrorAt] = useState<number | null>(
    null,
  );

  const pagesTabRef = useRef<HTMLButtonElement | null>(null);
  const templatesTabRef = useRef<HTMLButtonElement | null>(null);
  const pagesPanelHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const templatesPanelHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const pageCardRefs = useRef<Map<string, HTMLLIElement>>(new Map());
  const templateCardRefs = useRef<Map<string, HTMLLIElement>>(new Map());

  const pagesQuery = useInfiniteQuery({
    queryKey: favoriteKeys.pages(creatorId ?? "anonymous"),
    queryFn: ({ pageParam, signal }) =>
      listFavoritePages({ cursor: pageParam, size: PAGE_SIZE }, { signal }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    retry: shouldRetryTransientApiRead,
    retryDelay: 250,
    enabled: Boolean(creatorId) && activeTab === "pages",
  });

  const templatesQuery = useInfiniteQuery({
    queryKey: favoriteKeys.templates(creatorId ?? "anonymous"),
    queryFn: ({ pageParam, signal }) =>
      listFavoriteTemplates({ cursor: pageParam, size: PAGE_SIZE }, { signal }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    retry: shouldRetryTransientApiRead,
    retryDelay: 250,
    enabled: Boolean(creatorId) && activeTab === "templates",
  });

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const pageItems = pagesQuery.data?.pages.flatMap((page) => page.items) ?? [];
  const templateItems =
    templatesQuery.data?.pages.flatMap((page) => page.items) ?? [];

  const {
    data: pagesData,
    hasNextPage: hasMorePages,
    isFetchingNextPage: isFetchingMorePages,
    isError: isPagesError,
    fetchNextPage: fetchNextPagesPage,
  } = pagesQuery;

  const {
    data: templatesData,
    hasNextPage: hasMoreTemplates,
    isFetchingNextPage: isFetchingMoreTemplates,
    isError: isTemplatesError,
    fetchNextPage: fetchNextTemplatesPage,
  } = templatesQuery;

  useEffect(() => {
    if (
      activeTab === "pages" &&
      pagesData &&
      pageItems.length === 0 &&
      hasMorePages &&
      !isFetchingMorePages &&
      !isPagesError
    ) {
      void fetchNextPagesPage();
    }
  }, [
    activeTab,
    fetchNextPagesPage,
    hasMorePages,
    isFetchingMorePages,
    isPagesError,
    pageItems.length,
    pagesData,
  ]);

  useEffect(() => {
    if (
      activeTab === "templates" &&
      templatesData &&
      templateItems.length === 0 &&
      hasMoreTemplates &&
      !isFetchingMoreTemplates &&
      !isTemplatesError
    ) {
      void fetchNextTemplatesPage();
    }
  }, [
    activeTab,
    fetchNextTemplatesPage,
    hasMoreTemplates,
    isFetchingMoreTemplates,
    isTemplatesError,
    templateItems.length,
    templatesData,
  ]);

  const activeBannerError: FavoriteSurfaceError | null =
    favoriteError ??
    (idsQuery.isError && dismissedIdsErrorAt !== idsQuery.errorUpdatedAt
      ? {
          error: idsQuery.error,
          retry: () => {
            setDismissedIdsErrorAt(null);
            void idsQuery.refetch();
          },
        }
      : null);

  function selectTab(nextTab: FavoritesTab): void {
    setFavoriteError(null);
    if (nextTab === activeTab) {
      return;
    }
    router.replace(`/dashboard/favorites?tab=${nextTab}`, { scroll: false });
  }

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLDivElement>): void {
    if (
      event.key !== "ArrowRight" &&
      event.key !== "ArrowLeft" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return;
    }

    event.preventDefault();
    let nextTab: FavoritesTab = activeTab;
    if (event.key === "Home") {
      nextTab = "pages";
    } else if (event.key === "End") {
      nextTab = "templates";
    } else {
      nextTab = activeTab === "pages" ? "templates" : "pages";
    }

    selectTab(nextTab);
    if (nextTab === "pages") {
      pagesTabRef.current?.focus();
    } else {
      templatesTabRef.current?.focus();
    }
  }

  function scheduleFocusAfterRemoval(
    targetType: "page" | "template",
    removedId: string,
  ): void {
    const cardMap =
      targetType === "page" ? pageCardRefs.current : templateCardRefs.current;
    const cardElement = cardMap.get(removedId);
    const activeElement =
      typeof document !== "undefined" ? document.activeElement : null;

    if (
      !cardElement ||
      !activeElement ||
      !cardElement.contains(activeElement)
    ) {
      return;
    }

    const currentIds =
      targetType === "page"
        ? pageItems.map((item) => item.id)
        : templateItems.map((item) => item.id);
    const removedIndex = currentIds.indexOf(removedId);
    const nextFocusId =
      removedIndex !== -1
        ? (currentIds[removedIndex + 1] ?? currentIds[removedIndex - 1] ?? null)
        : null;

    window.requestAnimationFrame(() => {
      if (nextFocusId) {
        const nextButton = document.querySelector<HTMLButtonElement>(
          `button[data-favorite-toggle-type="${targetType}"][data-favorite-toggle-id="${nextFocusId}"]`,
        );
        if (nextButton) {
          nextButton.focus();
          return;
        }
      }

      const fallbackHeading =
        targetType === "page"
          ? pagesPanelHeadingRef.current
          : templatesPanelHeadingRef.current;
      fallbackHeading?.focus();
    });
  }

  if (session.isPending) {
    return (
      <LoadingState
        variant="page"
        id="dashboard-content"
        title="Opening your favorites"
        description="Checking your session."
      />
    );
  }

  return (
    <main className={styles.page} id="dashboard-content">
      <div className={styles.shell}>
        <section className={styles.hero} aria-labelledby="favorites-title">
          <p className={styles.heroContext}>Favorites</p>
          <h1 className="sr-only" id="favorites-title">
            Favorites
          </h1>
          <p className={styles.heroDescription}>
            Keep your most meaningful pages and favorite templates in one calm
            place.
          </p>
        </section>

        <p
          className="sr-only"
          role="status"
          aria-live="polite"
          data-favorite-live-region="true"
        >
          {announcement}
        </p>

        <section className={styles.section} aria-label="Favorite collections">
          <div className={styles.tabBar}>
            <div
              className={styles.tabList}
              role="tablist"
              aria-label="Favorite collections"
              onKeyDown={handleTabKeyDown}
            >
              <button
                ref={pagesTabRef}
                id="favorites-tab-pages"
                type="button"
                role="tab"
                className={styles.tab}
                aria-selected={activeTab === "pages"}
                aria-controls="favorites-panel-pages"
                tabIndex={activeTab === "pages" ? 0 : -1}
                onClick={() => selectTab("pages")}
              >
                <span>Pages</span>
                {hasHydratedIds ? (
                  <span className={styles.tabCount} data-favorite-count="pages">
                    {String(pageIds.length)}
                  </span>
                ) : null}
              </button>
              <button
                ref={templatesTabRef}
                id="favorites-tab-templates"
                type="button"
                role="tab"
                className={styles.tab}
                aria-selected={activeTab === "templates"}
                aria-controls="favorites-panel-templates"
                tabIndex={activeTab === "templates" ? 0 : -1}
                onClick={() => selectTab("templates")}
              >
                <span>Templates</span>
                {hasHydratedIds ? (
                  <span
                    className={styles.tabCount}
                    data-favorite-count="templates"
                  >
                    {String(templateIds.length)}
                  </span>
                ) : null}
              </button>
            </div>
          </div>

          <FavoriteErrorBanner
            className={styles.bannerSpacing}
            surfaceError={activeBannerError}
            hideFavoritesLink
            onDismiss={() => {
              if (favoriteError) {
                setFavoriteError(null);
                return;
              }
              if (idsQuery.isError) {
                setDismissedIdsErrorAt(idsQuery.errorUpdatedAt);
              }
            }}
          />

          <div
            id="favorites-panel-pages"
            role="tabpanel"
            aria-labelledby="favorites-tab-pages"
            hidden={activeTab !== "pages"}
          >
            <h2
              ref={pagesPanelHeadingRef}
              tabIndex={-1}
              className={`sr-only focus:not-sr-only focus:inline-block focus:mb-2 focus:rounded-small focus:px-2 focus:py-1 focus:text-ink focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-wine ${styles.panelHeading}`}
            >
              Favorite pages
            </h2>

            {activeTab === "pages" ? (
              pagesQuery.isPending ||
              (pageItems.length === 0 &&
                (pagesQuery.hasNextPage || pagesQuery.isFetchingNextPage)) ? (
                <LoadingState
                  variant="section"
                  hideFooter
                  title="Loading favorite pages"
                  description="Gathering the pages you starred."
                />
              ) : pagesQuery.isError ? (
                <section className={styles.statePanel} role="alert">
                  <p className={styles.eyebrow}>Favorite pages unavailable</p>
                  <h2>We could not load your favorite pages.</h2>
                  <p>{(pagesQuery.error as WebApiError).message}</p>
                  <button
                    className={styles.primaryButton}
                    type="button"
                    onClick={() => void pagesQuery.refetch()}
                  >
                    Try again
                  </button>
                </section>
              ) : pageItems.length === 0 ? (
                <section className={styles.statePanel}>
                  <p className={styles.eyebrow}>Nothing starred yet</p>
                  <h2>No favorite pages yet.</h2>
                  <p>
                    Star any letter from My Pages or its editor header to keep
                    it close at hand here.
                  </p>
                  <Link
                    className={styles.primaryButton}
                    href="/dashboard/pages"
                  >
                    Browse My Pages
                  </Link>
                </section>
              ) : (
                <FavoritesPagesPanel
                  items={pageItems}
                  currentTime={currentTime}
                  hasNextPage={Boolean(pagesQuery.hasNextPage)}
                  isFetchingNextPage={pagesQuery.isFetchingNextPage}
                  onFetchNextPage={() => void pagesQuery.fetchNextPage()}
                  registerCardRef={(id, node) => {
                    if (node) {
                      pageCardRefs.current.set(id, node);
                    } else {
                      pageCardRefs.current.delete(id);
                    }
                  }}
                  onUnstarStart={(item, pageTitle) => {
                    setFavoriteError(null);
                    setAnnouncement(`Removed "${pageTitle}" from favorites.`);
                    scheduleFocusAfterRemoval("page", item.id);
                  }}
                  onError={(error, retry) => {
                    setAnnouncement(error.message);
                    setFavoriteError({ error, retry });
                  }}
                />
              )
            ) : null}
          </div>

          <div
            id="favorites-panel-templates"
            role="tabpanel"
            aria-labelledby="favorites-tab-templates"
            hidden={activeTab !== "templates"}
          >
            <h2
              ref={templatesPanelHeadingRef}
              tabIndex={-1}
              className={`sr-only focus:not-sr-only focus:inline-block focus:mb-2 focus:rounded-small focus:px-2 focus:py-1 focus:text-ink focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-wine ${styles.panelHeading}`}
            >
              Favorite templates
            </h2>

            {activeTab === "templates" ? (
              templatesQuery.isPending ||
              (templateItems.length === 0 &&
                (templatesQuery.hasNextPage ||
                  templatesQuery.isFetchingNextPage)) ? (
                <LoadingState
                  variant="section"
                  hideFooter
                  title="Loading favorite templates"
                  description="Gathering the designs you bookmarked."
                />
              ) : templatesQuery.isError ? (
                <section className={styles.statePanel} role="alert">
                  <p className={styles.eyebrow}>
                    Favorite templates unavailable
                  </p>
                  <h2>We could not load your favorite templates.</h2>
                  <p>{(templatesQuery.error as WebApiError).message}</p>
                  <button
                    className={styles.primaryButton}
                    type="button"
                    onClick={() => void templatesQuery.refetch()}
                  >
                    Try again
                  </button>
                </section>
              ) : templateItems.length === 0 ? (
                <section className={styles.statePanel}>
                  <p className={styles.eyebrow}>Nothing starred yet</p>
                  <h2>No favorite templates yet.</h2>
                  <p>
                    Bookmark designs while browsing the catalog so you can start
                    new letters faster next time.
                  </p>
                  <Link className={styles.primaryButton} href="/templates">
                    Explore templates
                  </Link>
                </section>
              ) : (
                <FavoritesTemplatesPanel
                  items={templateItems}
                  currentTime={currentTime}
                  hasNextPage={Boolean(templatesQuery.hasNextPage)}
                  isFetchingNextPage={templatesQuery.isFetchingNextPage}
                  onFetchNextPage={() => void templatesQuery.fetchNextPage()}
                  registerCardRef={(id, node) => {
                    if (node) {
                      templateCardRefs.current.set(id, node);
                    } else {
                      templateCardRefs.current.delete(id);
                    }
                  }}
                  onUnstarStart={(item) => {
                    setFavoriteError(null);
                    setAnnouncement(`Removed "${item.name}" from favorites.`);
                    scheduleFocusAfterRemoval("template", item.id);
                  }}
                  onError={(error, retry) => {
                    setAnnouncement(error.message);
                    setFavoriteError({ error, retry });
                  }}
                />
              )
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
}
