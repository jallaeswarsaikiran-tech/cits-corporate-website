import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export const ACCESS_COOKIE_NAME = 'cits_access_token';
export const REFRESH_COOKIE_NAME = 'cits_refresh_token';
export const CSRF_COOKIE_NAME = 'cits_csrf_token';

const ACCESS_MAX_AGE_MS = 15 * 60 * 1000;
const REFRESH_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export function hashToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

export function generateCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function signAccessToken(payload) {
  return jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn,
  });
}

export function signRefreshToken(payload) {
  return jwt.sign(
    { ...payload, jti: crypto.randomUUID() },
    env.jwtRefreshSecret,
    { expiresIn: env.jwtRefreshExpiresIn }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtAccessSecret);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, env.jwtRefreshSecret);
}

export function getRefreshExpiryDate() {
  return new Date(Date.now() + REFRESH_MAX_AGE_MS);
}

export function setAuthCookies(res, { accessToken, refreshToken, csrfToken }) {
  const baseOptions = {
    sameSite: env.cookieSameSite,
    secure: env.cookieSecure,
  };

  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...baseOptions,
    httpOnly: true,
    path: '/',
    maxAge: ACCESS_MAX_AGE_MS,
  });

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...baseOptions,
    httpOnly: true,
    path: '/api/auth',
    maxAge: REFRESH_MAX_AGE_MS,
  });

  res.cookie(CSRF_COOKIE_NAME, csrfToken, {
    ...baseOptions,
    httpOnly: false,
    path: '/',
    maxAge: REFRESH_MAX_AGE_MS,
  });
}

export function clearAuthCookies(res) {
  const baseOptions = {
    sameSite: env.cookieSameSite,
    secure: env.cookieSecure,
  };

  res.clearCookie(ACCESS_COOKIE_NAME, { ...baseOptions, httpOnly: true, path: '/' });
  res.clearCookie(REFRESH_COOKIE_NAME, { ...baseOptions, httpOnly: true, path: '/api/auth' });
  res.clearCookie(CSRF_COOKIE_NAME, { ...baseOptions, httpOnly: false, path: '/' });
}
