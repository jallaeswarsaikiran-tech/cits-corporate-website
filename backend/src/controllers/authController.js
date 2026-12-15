import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { authService } from '../services/authService.js';
import {
  clearAuthCookies,
  REFRESH_COOKIE_NAME,
  setAuthCookies,
} from '../utils/tokenUtils.js';

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { profile, accessToken, refreshToken, csrfToken } = await authService.login({
    email,
    password,
    userAgent: req.get('user-agent'),
    ipAddress: req.ip,
  });

  setAuthCookies(res, { accessToken, refreshToken, csrfToken });

  return sendSuccess(res, {
    message: 'Login successful',
    data: {
      admin: profile,
      csrfToken,
    },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
  const { profile, accessToken, refreshToken, csrfToken } = await authService.refreshSession({
    rawRefreshToken,
    userAgent: req.get('user-agent'),
    ipAddress: req.ip,
  });

  setAuthCookies(res, { accessToken, refreshToken, csrfToken });

  return sendSuccess(res, {
    message: 'Session refreshed',
    data: {
      admin: profile,
      csrfToken,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
  await authService.logout({
    rawRefreshToken,
    adminUserId: req.admin?.id || null,
    ipAddress: req.ip,
  });

  clearAuthCookies(res);

  return sendSuccess(res, {
    message: 'Logged out successfully',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    message: 'Authenticated administrator profile retrieved',
    data: {
      admin: req.admin,
    },
  });
});
