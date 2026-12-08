import { Suspense } from "react";
import { LoadingState } from "@/components/loading-state";
import { FavoritesWorkspace } from "@/features/favorites/components/favorites-workspace";
import { normalizeFavoritesTab } from "@/features/favorites/favorites-tab";

export const metadata = {
  title: "Favorites | Letterly",
  description: "Revisit your favorite Letterly pages and templates.",
};

export default async function DashboardFavoritesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}): Promise<React.JSX.Element> {
  const params = await searchParams;
  const rawTab = Array.isArray(params.tab) ? params.tab.at(-1) : params.tab;
  const initialTab = normalizeFavoritesTab(rawTab);

  return (
    <Suspense
      fallback={
        <LoadingState
          variant="page"
          id="dashboard-content"
          title="Opening your favorites"
          description="Loading your saved pages and templates."
        />
      }
    >
      <FavoritesWorkspace initialTab={initialTab} />
    </Suspense>
  );
}
