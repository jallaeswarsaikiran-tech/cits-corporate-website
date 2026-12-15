import prisma from '../config/prisma.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ACCESS_COOKIE_NAME, verifyAccessToken } from '../utils/tokenUtils.js';

export const authenticateAdmin = asyncHandler(async (req, _res, next) => {
  let token = req.cookies?.[ACCESS_COOKIE_NAME];

  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.slice(7).trim();
  }

  if (!token) {
    throw new AppError('Authentication required. Please log in.', 401);
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    throw new AppError('Session expired or invalid access token.', 401);
  }

  const adminUser = await prisma.adminUser.findUnique({
    where: { id: decoded.adminUserId },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          isActive: true,
          userType: true,
        },
      },
      roles: {
        include: {
          role: {
            include: {
              permissions: {
                include: {
                  permission: { select: { code: true } },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!adminUser || adminUser.isDisabled || !adminUser.user?.isActive) {
    throw new AppError('Administrator account is disabled or unavailable.', 403);
  }

  const roleNames = adminUser.roles.map((r) => r.role.name);
  const permissionSet = new Set();
  for (const r of adminUser.roles) {
    for (const rp of r.role.permissions) {
      permissionSet.add(rp.permission.code);
    }
  }

  req.admin = {
    id: adminUser.id,
    userId: adminUser.userId,
    email: adminUser.user.email,
    fullName: adminUser.user.fullName,
    department: adminUser.department,
    roles: roleNames,
    permissions: Array.from(permissionSet),
  };

  next();
});

export function requireRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.admin) {
      return next(new AppError('Authentication required.', 401));
    }
    const hasMatch = req.admin.roles.some((role) => allowedRoles.includes(role));
    if (!hasMatch) {
      return next(new AppError('Insufficient role privileges for this operation.', 403));
    }
    return next();
  };
}

export function requirePermissions(...requiredPerms) {
  return (req, _res, next) => {
    if (!req.admin) {
      return next(new AppError('Authentication required.', 401));
    }
    if (req.admin.roles.includes('SUPER_ADMIN')) {
      return next();
    }
    const hasAll = requiredPerms.every((perm) => req.admin.permissions.includes(perm));
    if (!hasAll) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    return next();
  };
}
