import { HttpStatus } from '@nestjs/common';
import { favoriteCursorPayloadSchema } from '@letterly/contracts/favorites';
import { ApiException } from '../../../infrastructure/http/api-exception';
import type { FavoriteCursor } from '../domain/favorites.types';

const CANONICAL_BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;
const MAX_CURSOR_LENGTH = 512;

export function encodeFavoriteCursor(cursor: FavoriteCursor): string {
  return Buffer.from(
    JSON.stringify({
      version: 1,
      createdAt: cursor.createdAt.toISOString(),
      id: cursor.id,
    }),
    'utf8',
  ).toString('base64url');
}

export function decodeFavoriteCursor(
  value: string | undefined,
): FavoriteCursor | null {
  if (value === undefined) {
    return null;
  }

  if (
    value.length === 0 ||
    value.length > MAX_CURSOR_LENGTH ||
    !CANONICAL_BASE64URL_PATTERN.test(value)
  ) {
    throw invalidCursorException();
  }

  try {
    const raw = Buffer.from(value, 'base64url');
    if (raw.toString('base64url') !== value) {
      throw invalidCursorException();
    }

    const payload: unknown = JSON.parse(raw.toString('utf8'));
    const parsed = favoriteCursorPayloadSchema.parse(payload);
    const createdAt = new Date(parsed.createdAt);
    if (Number.isNaN(createdAt.getTime())) {
      throw invalidCursorException();
    }

    return {
      createdAt,
      id: parsed.id,
    };
  } catch (error) {
    if (error instanceof ApiException) {
      throw error;
    }
    throw invalidCursorException();
  }
}

function invalidCursorException(): ApiException {
  return new ApiException({
    statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
    code: 'INVALID_CURSOR',
    message: 'Invalid favorites cursor',
  });
}
