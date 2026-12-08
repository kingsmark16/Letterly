"use client";

import { Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { WebApiError } from "../../../lib/api/errors";
import { createSignInPath } from "../../../lib/return-path";
import {
  useFavoriteIds,
  useToggleFavorite,
  type FavoriteTargetType,
  type ToggleFavoriteVariables,
} from "../hooks/use-favorites";
import { useFavoriteSurfaceError } from "./favorite-surface-error-provider";

const toggleBaseClasses =
  "inline-flex items-center justify-center min-w-[var(--letterly-target-min)] min-h-target p-0 rounded-full border cursor-pointer transition-colors duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine disabled:opacity-65 disabled:cursor-wait motion-reduce:transition-none";

const toggleActiveClasses =
  "border-wine bg-surface-muted text-wine enabled:hover:border-wine-hover enabled:hover:text-wine-hover";

const toggleInactiveClasses =
  "border-border bg-surface text-ink-muted enabled:hover:border-wine enabled:hover:bg-surface-muted enabled:hover:text-wine";

const toggleOverlayClasses = "shadow-low";

const alertActionClasses =
  "inline-flex min-h-target items-center justify-center px-3 py-1 rounded-small border border-border bg-surface-muted text-label font-bold text-wine no-underline cursor-pointer hover:text-wine-hover hover:border-wine focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-wine";

export interface FavoriteToggleButtonProps {
  targetType: FavoriteTargetType;
  targetId: string;
  itemLabel: string;
  addLabel?: string;
  removeLabel?: string;
  variant?: "inline" | "overlay";
  fallbackFavorited?: boolean;
  className?: string;
  onBeforeMutate?: (variables: ToggleFavoriteVariables) => void;
  onMutated?: (variables: ToggleFavoriteVariables) => void;
  onError?: (
    error: WebApiError,
    variables: ToggleFavoriteVariables,
    retry: () => void,
  ) => void;
}

export function FavoriteToggleButton({
  targetType,
  targetId,
  itemLabel,
  addLabel,
  removeLabel,
  variant = "inline",
  fallbackFavorited = false,
  className,
  onBeforeMutate,
  onMutated,
  onError,
}: FavoriteToggleButtonProps): React.JSX.Element {
  const router = useRouter();
  const surfaceErrorContext = useFavoriteSurfaceError();
  const {
    session,
    query: idsQuery,
    pageIdSet,
    templateIdSet,
  } = useFavoriteIds();
  const [localError, setLocalError] = useState<{
    error: WebApiError;
    variables: ToggleFavoriteVariables;
  } | null>(null);

  const isFavorited = idsQuery.data
    ? targetType === "page"
      ? pageIdSet.has(targetId)
      : templateIdSet.has(targetId)
    : fallbackFavorited;

  const toggleMutation = useToggleFavorite({
    onSuccess: (variables) => {
      setLocalError(null);
      surfaceErrorContext?.clearError();
      onMutated?.(variables);
    },
    onError: (error, variables) => {
      const retry = (): void => {
        surfaceErrorContext?.clearError();
        onBeforeMutate?.(variables);
        toggleMutation.mutate(variables);
      };
      if (onError) {
        onError(error, variables, retry);
        return;
      }
      if (surfaceErrorContext) {
        surfaceErrorContext.reportError(error, retry);
        return;
      }
      setLocalError({ error, variables });
    },
  });

  const resolvedAddLabel = addLabel ?? `Favorite ${itemLabel}`;
  const resolvedRemoveLabel =
    removeLabel ?? `Remove ${itemLabel} from favorites`;
  const accessibleLabel = isFavorited ? resolvedRemoveLabel : resolvedAddLabel;

  function handleClick(): void {
    if (session.isPending) {
      return;
    }

    if (!session.data) {
      const currentPath =
        typeof window !== "undefined"
          ? `${window.location.pathname}${window.location.search}`
          : "/templates";
      router.push(createSignInPath(currentPath));
      return;
    }

    setLocalError(null);
    surfaceErrorContext?.clearError();
    const variables: ToggleFavoriteVariables = {
      targetType,
      targetId,
      nextFavorited: !isFavorited,
    };
    onBeforeMutate?.(variables);
    toggleMutation.mutate(variables);
  }

  const buttonClassName = [
    toggleBaseClasses,
    isFavorited ? toggleActiveClasses : toggleInactiveClasses,
    variant === "overlay" ? toggleOverlayClasses : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className="relative inline-flex shrink-0">
      <button
        type="button"
        className={buttonClassName}
        aria-label={accessibleLabel}
        aria-pressed={isFavorited}
        aria-busy={session.isPending}
        disabled={session.isPending}
        data-favorite-toggle-type={targetType}
        data-favorite-toggle-id={targetId}
        onClick={handleClick}
      >
        <Star
          aria-hidden="true"
          focusable="false"
          className="h-5 w-5 shrink-0"
          strokeWidth={1.9}
          fill={isFavorited ? "currentColor" : "none"}
        />
      </button>

      {localError ? (
        <div
          className="absolute right-0 top-full z-20 mt-1 w-64 rounded-small border border-error bg-surface p-3 text-label text-ink shadow-medium"
          role="alert"
        >
          <p className="m-0 font-semibold text-error">
            {localError.error.message}
          </p>
          <div className="mt-2 inline-flex flex-wrap items-center gap-2">
            {localError.error.code === "FAVORITES_LIMIT_REACHED" ? (
              <Link className={alertActionClasses} href="/dashboard/favorites">
                Manage favorites
              </Link>
            ) : (
              <button
                type="button"
                className={alertActionClasses}
                onClick={() => {
                  const retryVariables = localError.variables;
                  setLocalError(null);
                  onBeforeMutate?.(retryVariables);
                  toggleMutation.mutate(retryVariables);
                }}
              >
                Try again
              </button>
            )}
            <button
              type="button"
              className={alertActionClasses}
              onClick={() => setLocalError(null)}
            >
              Dismiss
            </button>
          </div>
        </div>
      ) : null}
    </span>
  );
}
