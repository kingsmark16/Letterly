export type FavoritesTab = "pages" | "templates";

export function normalizeFavoritesTab(
  value: string | null | undefined,
): FavoritesTab {
  return value === "templates" ? "templates" : "pages";
}
