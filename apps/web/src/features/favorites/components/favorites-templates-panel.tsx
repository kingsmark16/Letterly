"use client";

import type { FavoriteTemplateItem } from "@letterly/contracts/favorites";
import type { WebApiError } from "../../../lib/api/errors";
import { CatalogTemplateCard } from "../../catalog/components/catalog-template-card";
import { formatRelativeDate } from "../../pages/dashboard/format-relative-date";
import { FavoriteToggleButton } from "./favorite-toggle-button";
import styles from "./favorites-workspace.module.css";

export function FavoritesTemplatesPanel({
  items,
  currentTime,
  hasNextPage,
  isFetchingNextPage,
  onFetchNextPage,
  registerCardRef,
  onUnstarStart,
  onError,
}: {
  items: FavoriteTemplateItem[];
  currentTime: number;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onFetchNextPage: () => void;
  registerCardRef: (id: string, node: HTMLLIElement | null) => void;
  onUnstarStart: (item: FavoriteTemplateItem) => void;
  onError: (error: WebApiError, retry: () => void) => void;
}): React.JSX.Element {
  return (
    <>
      <ul className={styles.templateGrid}>
        {items.map((item) => {
          const favoritedLabel = formatRelativeDate(
            item.favoritedAt,
            currentTime,
          );

          return (
            <li
              key={item.id}
              ref={(node) => {
                registerCardRef(item.id, node);
              }}
            >
              <CatalogTemplateCard
                categoryName={item.categoryName}
                template={item}
                footerMeta={
                  <span>
                    Favorited{" "}
                    <time dateTime={item.favoritedAt}>{favoritedLabel}</time>
                  </span>
                }
                favoriteControl={
                  <FavoriteToggleButton
                    targetType="template"
                    targetId={item.id}
                    itemLabel={item.name}
                    variant="inline"
                    fallbackFavorited
                    onBeforeMutate={(variables) => {
                      if (!variables.nextFavorited) {
                        onUnstarStart(item);
                      }
                    }}
                    onError={(error, _variables, retry) =>
                      onError(error, retry)
                    }
                  />
                }
              />
            </li>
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
            {isFetchingNextPage ? "Loading more…" : "Load more templates"}
          </button>
        </div>
      ) : null}
    </>
  );
}
