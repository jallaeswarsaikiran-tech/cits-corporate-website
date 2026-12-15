import crypto from 'node:crypto';
import AppError from '../utils/AppError.js';
import {
  ACCESS_COOKIE_NAME,
  CSRF_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
} from '../utils/tokenUtils.js';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function safeCompare(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Double-submit cookie CSRF protection for cookie-authenticated state-changing endpoints.
 */
export function verifyCsrf(req, _res, next) {
  if (!MUTATING_METHODS.has(req.method)) {
    return next();
  }

  const usesCookieSession =
    Boolean(req.cookies?.[ACCESS_COOKIE_NAME]) || Boolean(req.cookies?.[REFRESH_COOKIE_NAME]);

  // Requests authenticated strictly via Bearer header without cookies are not vulnerable to CSRF
  if (!usesCookieSession && req.headers.authorization?.startsWith('Bearer ')) {
    return next();
  }

  const csrfCookie = req.cookies?.[CSRF_COOKIE_NAME];
  const csrfHeader = req.get('x-csrf-token');

  if (!csrfCookie || !csrfHeader || !safeCompare(csrfCookie, csrfHeader)) {
    return next(new AppError('Invalid or missing CSRF token.', 403));
  }

  return next();
}
