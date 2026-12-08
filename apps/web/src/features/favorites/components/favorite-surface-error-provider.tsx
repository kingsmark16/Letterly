"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { WebApiError } from "../../../lib/api/errors";
import {
  FavoriteErrorBanner,
  type FavoriteSurfaceError,
} from "./favorite-error-banner";

interface FavoriteSurfaceErrorContextValue {
  reportError: (error: WebApiError, retry: () => void) => void;
  clearError: () => void;
}

const FavoriteSurfaceErrorContext =
  createContext<FavoriteSurfaceErrorContextValue | null>(null);

export function useFavoriteSurfaceError(): FavoriteSurfaceErrorContextValue | null {
  return useContext(FavoriteSurfaceErrorContext);
}

export function FavoriteSurfaceErrorProvider({
  children,
  bannerClassName,
  hideFavoritesLink = false,
}: {
  children: React.ReactNode;
  bannerClassName?: string;
  hideFavoritesLink?: boolean;
}): React.JSX.Element {
  const [surfaceError, setSurfaceError] = useState<FavoriteSurfaceError | null>(
    null,
  );

  const reportError = useCallback((error: WebApiError, retry: () => void) => {
    setSurfaceError({ error, retry });
  }, []);

  const clearError = useCallback(() => {
    setSurfaceError(null);
  }, []);

  const value = useMemo(
    () => ({ reportError, clearError }),
    [reportError, clearError],
  );

  return (
    <FavoriteSurfaceErrorContext.Provider value={value}>
      <FavoriteErrorBanner
        className={bannerClassName}
        surfaceError={surfaceError}
        hideFavoritesLink={hideFavoritesLink}
        onDismiss={clearError}
      />
      {children}
    </FavoriteSurfaceErrorContext.Provider>
  );
}
