"use client";

import type { FavoritePageItem } from "@letterly/contracts/favorites";
import type { PageSummary } from "@letterly/contracts/pages";
import type { WebApiError } from "../../../lib/api/errors";
import { formatRelativeDate } from "../../pages/dashboard/format-relative-date";
import {
  getPageSummaryTitle,
  PageSummaryCard,
} from "../../pages/dashboard/page-summary-card";
import { FavoriteToggleButton } from "./favorite-toggle-button";
import styles from "./favorites-workspace.module.css";

const pageStatusLabels: Record<PageSummary["status"], string> = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  UNPUBLISHED: "Unpublished",
  ARCHIVED: "Archived",
};

export function FavoritesPagesPanel({
  items,
  currentTime,
  hasNextPage,
  isFetchingNextPage,
  onFetchNextPage,
  registerCardRef,
  onUnstarStart,
  onError,
}: {
  items: FavoritePageItem[];
  currentTime: number;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onFetchNextPage: () => void;
  registerCardRef: (id: string, node: HTMLLIElement | null) => void;
  onUnstarStart: (item: FavoritePageItem, pageTitle: string) => void;
  onError: (error: WebApiError, retry: () => void) => void;
}): React.JSX.Element {
  return (
    <>
      <ul className={styles.pageGrid}>
        {items.map((item) => {
          const pageTitle = getPageSummaryTitle(item);
          const initialSection =
            item.status === "PUBLISHED" ? "analytics" : "content";
          const favoritedLabel = formatRelativeDate(
            item.favoritedAt,
            currentTime,
          );

          return (
            <PageSummaryCard
              key={item.id}
              cardRef={(node) => {
                registerCardRef(item.id, node);
              }}
              page={item}
              href={`/dashboard/pages/${item.id}/edit?section=${initialSection}`}
              ariaLabel={`Open ${pageStatusLabels[item.status].toLowerCase()} page "${pageTitle}" for ${item.recipientLabel}, favorited ${favoritedLabel}`}
              signature={
                <>
                  with love <span>♡</span>
                </>
              }
              metadataLabel="Favorited"
              metadataValue={
                <time dateTime={item.favoritedAt}>{favoritedLabel}</time>
              }
              thumbnailInstanceId={`favorite-page-${item.id}`}
              favoriteControl={
                <FavoriteToggleButton
                  targetType="page"
                  targetId={item.id}
                  itemLabel={pageTitle}
                  variant="overlay"
                  fallbackFavorited
                  onBeforeMutate={(variables) => {
                    if (!variables.nextFavorited) {
                      onUnstarStart(item, pageTitle);
                    }
                  }}
                  onError={(error, _variables, retry) => onError(error, retry)}
                />
              }
            />
          );
        })}
      </ul>

      {hasNextPage ? (
        <div className={styles.loadMoreArea}>
          <button
            className={styles.secondaryButton}
            type="button"
            disabled={isFetchingNextPage}
            onClick={onFetchNextPage}
          >
            {isFetchingNextPage ? "Loading more…" : "Load more pages"}
          </button>
        </div>
      ) : null}
    </>
  );
}
