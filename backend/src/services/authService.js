import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import AppError from '../utils/AppError.js';
import {
  generateCsrfToken,
  getRefreshExpiryDate,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokenUtils.js';
import { recordAuditLog } from './auditService.js';

function formatAdminProfile(adminUser) {
  const roles = adminUser.roles.map((r) => r.role.name);
  const permSet = new Set();
  for (const r of adminUser.roles) {
    for (const rp of r.role.permissions) {
      permSet.add(rp.permission.code);
    }
  }

  return {
    id: adminUser.id,
    userId: adminUser.userId,
    email: adminUser.user.email,
    fullName: adminUser.user.fullName,
    phone: adminUser.user.phone,
    department: adminUser.department,
    lastLoginAt: adminUser.lastLoginAt,
    roles,
    permissions: Array.from(permSet),
  };
}

async function fetchActiveAdminById(adminUserId) {
  const adminUser = await prisma.adminUser.findUnique({
    where: { id: adminUserId },
    include: {
      user: true,
      roles: {
        include: {
          role: {
            include: {
              permissions: {
                include: { permission: { select: { code: true } } },
              },
            },
          },
        },
      },
    },
  });

  if (!adminUser || adminUser.isDisabled || !adminUser.user?.isActive) {
    return null;
  }
  return adminUser;
}

export const authService = {
  async login({ email, password, userAgent, ipAddress }) {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        adminUser: {
          include: {
            user: true,
            roles: {
              include: {
                role: {
                  include: {
                    permissions: {
                      include: { permission: { select: { code: true } } },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user || user.userType !== 'ADMIN' || !user.adminUser) {
      throw new AppError('Invalid email or password.', 401);
    }

    const adminUser = user.adminUser;
    if (adminUser.isDisabled || !user.isActive) {
      throw new AppError('This administrator account has been disabled.', 403);
    }

    const passwordMatches = await bcrypt.compare(password, adminUser.passwordHash);
    if (!passwordMatches) {
      await recordAuditLog({
        adminUserId: adminUser.id,
        action: 'LOGIN_FAILED',
        resourceType: 'AUTH',
        ipAddress,
      });
      throw new AppError('Invalid email or password.', 401);
    }

    const profile = formatAdminProfile(adminUser);
    const accessToken = signAccessToken({
      adminUserId: adminUser.id,
      userId: user.id,
      roles: profile.roles,
    });
    const refreshToken = signRefreshToken({
      adminUserId: adminUser.id,
    });
    const csrfToken = generateCsrfToken();

    await prisma.$transaction([
      prisma.refreshToken.create({
        data: {
          adminUserId: adminUser.id,
          tokenHash: hashToken(refreshToken),
          expiresAt: getRefreshExpiryDate(),
          userAgent: userAgent?.slice(0, 255) || null,
          ipAddress: ipAddress || null,
        },
      }),
      prisma.adminUser.update({
        where: { id: adminUser.id },
        data: { lastLoginAt: new Date() },
      }),
    ]);

    await recordAuditLog({
      adminUserId: adminUser.id,
      action: 'LOGIN_SUCCESS',
      resourceType: 'AUTH',
      ipAddress,
    });

    return { profile, accessToken, refreshToken, csrfToken };
  },

  async refreshSession({ rawRefreshToken, userAgent, ipAddress }) {
    if (!rawRefreshToken) {
      throw new AppError('Refresh token is missing.', 401);
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(rawRefreshToken);
    } catch {
      throw new AppError('Invalid or expired refresh token.', 401);
    }

    const existingHash = hashToken(rawRefreshToken);
    const storedToken = await prisma.refreshToken.findUnique({
      where: { tokenHash: existingHash },
    });

    if (!storedToken) {
      throw new AppError('Refresh session not recognized.', 401);
    }

    // Reuse detection: if a previously rotated/revoked token is replayed, revoke all tokens for this admin
    if (storedToken.revokedAt) {
      await prisma.refreshToken.updateMany({
        where: { adminUserId: storedToken.adminUserId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      await recordAuditLog({
        adminUserId: storedToken.adminUserId,
        action: 'REFRESH_TOKEN_REUSE_DETECTED',
        resourceType: 'AUTH',
        ipAddress,
      });
      throw new AppError('Refresh token reuse detected. Please log in again.', 401);
    }

    if (storedToken.expiresAt < new Date()) {
      throw new AppError('Refresh token expired. Please log in again.', 401);
    }

    const adminUser = await fetchActiveAdminById(decoded.adminUserId);
    if (!adminUser) {
      throw new AppError('Administrator account is disabled or unavailable.', 403);
    }

    const profile = formatAdminProfile(adminUser);
    const newAccessToken = signAccessToken({
      adminUserId: adminUser.id,
      userId: adminUser.userId,
      roles: profile.roles,
    });
    const newRefreshToken = signRefreshToken({
      adminUserId: adminUser.id,
    });
    const csrfToken = generateCsrfToken();

    await prisma.$transaction(async (tx) => {
      const created = await tx.refreshToken.create({
        data: {
          adminUserId: adminUser.id,
          tokenHash: hashToken(newRefreshToken),
          expiresAt: getRefreshExpiryDate(),
          userAgent: userAgent?.slice(0, 255) || null,
          ipAddress: ipAddress || null,
        },
      });

      await tx.refreshToken.update({
        where: { id: storedToken.id },
        data: {
          revokedAt: new Date(),
          replacedByTokenId: created.id,
        },
      });
    });

    return {
      profile,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      csrfToken,
    };
  },

  async logout({ rawRefreshToken, adminUserId = null, ipAddress = null }) {
    if (rawRefreshToken) {
      const tokenHash = hashToken(rawRefreshToken);
      const tokenRecord = await prisma.refreshToken.findUnique({ where: { tokenHash } });
      if (tokenRecord && !tokenRecord.revokedAt) {
        await prisma.refreshToken.update({
          where: { id: tokenRecord.id },
          data: { revokedAt: new Date() },
        });
      }
      adminUserId = adminUserId || tokenRecord?.adminUserId || null;
    }

    if (adminUserId) {
      await recordAuditLog({
        adminUserId,
        action: 'LOGOUT',
        resourceType: 'AUTH',
        ipAddress,
      });
    }
  },
};
