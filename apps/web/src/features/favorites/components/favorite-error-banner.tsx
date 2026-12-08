"use client";

import Link from "next/link";
import type { WebApiError } from "../../../lib/api/errors";

export interface FavoriteSurfaceError {
  error: WebApiError;
  retry: () => void;
}

const bannerBaseClasses =
  "mb-4 flex flex-wrap items-center justify-between gap-3 rounded-medium border border-error bg-surface px-4 py-3 text-small text-ink";

const actionClasses =
  "inline-flex min-h-target items-center justify-center rounded-small border border-border bg-surface-muted px-3 py-1 text-label font-bold text-wine no-underline cursor-pointer hover:border-wine hover:text-wine-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine";

export function FavoriteErrorBanner({
  surfaceError,
  onDismiss,
  hideFavoritesLink = false,
  className,
}: {
  surfaceError: FavoriteSurfaceError | null;
  onDismiss: () => void;
  hideFavoritesLink?: boolean;
  className?: string;
}): React.JSX.Element | null {
  if (!surfaceError) {
    return null;
  }

  const isLimitReached = surfaceError.error.code === "FAVORITES_LIMIT_REACHED";

  return (
    <div
      className={
        className ? `${bannerBaseClasses} ${className}` : bannerBaseClasses
      }
      data-favorite-error-banner="true"
      role="alert"
    >
      <p className="m-0 font-semibold text-error">
        {surfaceError.error.message}
      </p>
      <div className="inline-flex flex-wrap items-center gap-2">
        {isLimitReached && !hideFavoritesLink ? (
          <Link className={actionClasses} href="/dashboard/favorites">
            Manage favorites
          </Link>
        ) : !isLimitReached ? (
          <button
            type="button"
            className={actionClasses}
            onClick={() => {
              onDismiss();
              surfaceError.retry();
            }}
          >
            Try again
          </button>
        ) : null}
        <button type="button" className={actionClasses} onClick={onDismiss}>
          Dismiss
        </button>
      </div>
    </div>
  );
}
