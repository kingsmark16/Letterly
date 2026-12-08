import type { Response } from 'express';
import type { RequestWithContext } from '../../infrastructure/http/request-context';

const mockAuthHandler = jest.fn().mockResolvedValue(undefined);

jest.mock('better-auth/node', () => ({
  toNodeHandler: jest.fn(() => mockAuthHandler),
}));

jest.mock('./infrastructure/better-auth', () => ({
  auth: {},
}));

import { AuthController } from './auth.controller';

describe('AuthController', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  function createRequest(path: string): RequestWithContext {
    return {
      path,
      headers: {
        'cf-connecting-ip': '198.51.100.10',
        'x-forwarded-for': '198.51.100.10',
        'x-real-ip': '198.51.100.10',
        'x-letterly-client-ip': '198.51.100.10',
      },
      ip: '203.0.113.10',
      requestId: undefined,
    } as unknown as RequestWithContext;
  }

  function createResponse() {
    const setHeader = jest.fn();
    const json = jest.fn();
    const status = jest.fn(() => ({ json }));
    const response = { setHeader, status, json } as unknown as Response;

    return { response, setHeader, status, json };
  }

  it.each([
    '/api/auth/sign-in/social',
    '/api/auth/callback/google',
    '/api/auth/get-session',
    '/api/auth/sign-out',
  ])(
    'adds no-store security headers and forwards %s to Better Auth',
    async (path) => {
      const controller = new AuthController();
      const request = createRequest(path);
      const { response, setHeader, status } = createResponse();

      await controller.handle(request, response);

      expect(request.headers['x-request-id']).toEqual(expect.any(String));
      expect(request.headers['x-letterly-client-ip']).toBe('203.0.113.10');
      expect(request.headers['cf-connecting-ip']).toBeUndefined();
      expect(request.headers['x-forwarded-for']).toBeUndefined();
      expect(request.headers['x-real-ip']).toBeUndefined();
      expect(setHeader).toHaveBeenCalledWith(
        'X-Request-ID',
        request.headers['x-request-id'],
      );
      expect(setHeader).toHaveBeenCalledWith('Cache-Control', 'no-store');
      expect(setHeader).toHaveBeenCalledWith('Referrer-Policy', 'no-referrer');
      expect(setHeader).toHaveBeenCalledWith(
        'X-Content-Type-Options',
        'nosniff',
      );
      expect(status).not.toHaveBeenCalled();
      expect(mockAuthHandler).toHaveBeenCalledWith(request, response);
    },
  );

  it.each([
    '/api/auth/sign-in/email',
    '/api/auth/sign-up/email',
    '/api/auth/send-verification-email',
    '/api/auth/verify-email',
    '/api/auth/request-password-reset',
    '/api/auth/reset-password',
    '/api/auth/reset-password/sample-reset-token',
    '/api/auth/change-password',
    '/api/auth/set-password',
    '/api/auth/SIGN-IN/EMAIL///',
    '/api/auth/sign-in/%65mail',
    '/api/auth/%E0%A4%A',
  ])(
    'rejects retired or malformed credential path %s with a generic 404 before Better Auth',
    async (path) => {
      const controller = new AuthController();
      const request = createRequest(path);
      const { response, setHeader, status, json } = createResponse();

      await controller.handle(request, response);

      expect(setHeader).toHaveBeenCalledWith('Cache-Control', 'no-store');
      expect(setHeader).toHaveBeenCalledWith('Referrer-Policy', 'no-referrer');
      expect(setHeader).toHaveBeenCalledWith(
        'X-Content-Type-Options',
        'nosniff',
      );
      expect(status).toHaveBeenCalledWith(404);
      expect(json).toHaveBeenCalledWith({
        code: 'NOT_FOUND',
        message: 'Resource not found',
      });
      expect(mockAuthHandler).not.toHaveBeenCalled();
    },
  );
});
