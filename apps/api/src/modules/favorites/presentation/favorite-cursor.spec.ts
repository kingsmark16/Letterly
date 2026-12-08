import { ApiException } from '../../../infrastructure/http/api-exception';
import { decodeFavoriteCursor, encodeFavoriteCursor } from './favorite-cursor';

const favoriteId = '11111111-1111-4111-8111-111111111111';
const createdAt = new Date('2026-12-08T07:01:23.456Z');

describe('favorite-cursor', () => {
  it('encodes and decodes canonical base64url cursors losslessly', () => {
    const encoded = encodeFavoriteCursor({ createdAt, id: favoriteId });
    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);

    const decoded = decodeFavoriteCursor(encoded);
    expect(decoded).toEqual({
      createdAt,
      id: favoriteId,
    });
  });

  it('returns null when cursor is omitted', () => {
    expect(decodeFavoriteCursor(undefined)).toBeNull();
  });

  it.each([
    '',
    'not!valid',
    'a'.repeat(513),
    Buffer.from(
      JSON.stringify({
        version: 2,
        createdAt: createdAt.toISOString(),
        id: favoriteId,
      }),
    ).toString('base64url'),
    Buffer.from(
      JSON.stringify({ version: 1, createdAt: 'not-a-date', id: favoriteId }),
    ).toString('base64url'),
    Buffer.from(
      JSON.stringify({
        version: 1,
        createdAt: createdAt.toISOString(),
        id: 'not-a-uuid',
      }),
    ).toString('base64url'),
    Buffer.from(
      JSON.stringify({
        version: 1,
        createdAt: createdAt.toISOString(),
        id: favoriteId,
        extra: true,
      }),
    ).toString('base64url'),
    `${encodeFavoriteCursor({ createdAt, id: favoriteId })}=`,
  ])(
    'rejects malformed or tampered cursor %p with 422 INVALID_CURSOR',
    (badCursor) => {
      let thrown: unknown;
      try {
        decodeFavoriteCursor(badCursor);
      } catch (error) {
        thrown = error;
      }

      expect(thrown).toBeInstanceOf(ApiException);
      expect((thrown as ApiException).toApiError()).toMatchObject({
        statusCode: 422,
        code: 'INVALID_CURSOR',
      });
    },
  );
});
