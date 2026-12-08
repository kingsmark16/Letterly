export class FavoriteCreatorUnavailableError extends Error {
  constructor() {
    super('Creator account is unavailable');
    this.name = 'FavoriteCreatorUnavailableError';
  }
}

export class FavoritePageNotFoundError extends Error {
  constructor() {
    super('Page not found');
    this.name = 'FavoritePageNotFoundError';
  }
}

export class FavoriteTemplateUnavailableError extends Error {
  constructor() {
    super('Template is unavailable');
    this.name = 'FavoriteTemplateUnavailableError';
  }
}

export class FavoritesLimitReachedError extends Error {
  constructor(
    readonly target: 'page' | 'template',
    readonly limit: number,
  ) {
    super(
      target === 'page'
        ? `You can favorite at most ${limit} pages`
        : `You can favorite at most ${limit} templates`,
    );
    this.name = 'FavoritesLimitReachedError';
  }
}
