export const favoriteKeys = {
  all: ["favorites"] as const,
  forCreator: (creatorId: string) => ["favorites", creatorId] as const,
  ids: (creatorId: string) => ["favorites", creatorId, "ids"] as const,
  pages: (creatorId: string) => ["favorites", creatorId, "pages"] as const,
  templates: (creatorId: string) =>
    ["favorites", creatorId, "templates"] as const,
};

export const favoriteToggleMutationKey = ["favorites", "toggle"] as const;
