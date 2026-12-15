import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import AppError from '../utils/AppError.js';
import { recordAuditLog } from './auditService.js';

function sanitizeAdminRow(adminUser) {
  return {
    id: adminUser.id,
    userId: adminUser.userId,
    email: adminUser.user.email,
    fullName: adminUser.user.fullName,
    phone: adminUser.user.phone,
    department: adminUser.department,
    isDisabled: adminUser.isDisabled,
    lastLoginAt: adminUser.lastLoginAt,
    createdAt: adminUser.createdAt,
    roles: adminUser.roles.map((r) => r.role.name),
  };
}

export const adminUserService = {
  async listAdmins() {
    const rows = await prisma.adminUser.findMany({
      include: {
        user: { select: { id: true, email: true, fullName: true, phone: true, isActive: true } },
        roles: { include: { role: { select: { id: true, name: true } } } },
      },
      orderBy: { id: 'asc' },
    });
    return rows.map(sanitizeAdminRow);
  },

  async createAdmin(payload, actorAdminId, ipAddress) {
    const email = payload.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const roles = await prisma.role.findMany({
      where: { name: { in: payload.roles } },
    });
    if (roles.length === 0) {
      throw new AppError('At least one valid role must be assigned.', 400);
    }

    const passwordHash = await bcrypt.hash(payload.password, 12);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          fullName: payload.fullName,
          phone: payload.phone || null,
          userType: 'ADMIN',
          isActive: true,
        },
      });

      const adminUser = await tx.adminUser.create({
        data: {
          userId: user.id,
          passwordHash,
          department: payload.department || null,
        },
      });

      await tx.adminUserRole.createMany({
        data: roles.map((role) => ({
          adminUserId: adminUser.id,
          roleId: role.id,
        })),
      });

      return tx.adminUser.findUnique({
        where: { id: adminUser.id },
        include: {
          user: { select: { id: true, email: true, fullName: true, phone: true, isActive: true } },
          roles: { include: { role: { select: { id: true, name: true } } } },
        },
      });
    });

    await recordAuditLog({
      adminUserId: actorAdminId,
      action: 'CREATE_ADMIN',
      resourceType: 'ADMIN_USER',
      resourceId: created.id,
      details: { email, roles: payload.roles },
      ipAddress,
    });

    return sanitizeAdminRow(created);
  },

  async updateAdmin(id, payload, actorAdminId, ipAddress) {
    const adminId = Number(id);
    const existing = await prisma.adminUser.findUnique({
      where: { id: adminId },
      include: { user: true },
    });
    if (!existing) {
      throw new AppError('Administrator account not found.', 404);
    }

    if (adminId === actorAdminId && payload.isDisabled === true) {
      throw new AppError('You cannot disable your own active account.', 400);
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (payload.fullName || payload.phone !== undefined) {
        await tx.user.update({
          where: { id: existing.userId },
          data: {
            ...(payload.fullName ? { fullName: payload.fullName } : {}),
            ...(payload.phone !== undefined ? { phone: payload.phone || null } : {}),
          },
        });
      }

      const adminUpdateData = {};
      if (payload.department !== undefined) adminUpdateData.department = payload.department || null;
      if (payload.isDisabled !== undefined) adminUpdateData.isDisabled = Boolean(payload.isDisabled);
      if (payload.password) {
        adminUpdateData.passwordHash = await bcrypt.hash(payload.password, 12);
      }

      if (Object.keys(adminUpdateData).length > 0) {
        await tx.adminUser.update({
          where: { id: adminId },
          data: adminUpdateData,
        });
      }

      if (payload.isDisabled === true) {
        await tx.refreshToken.updateMany({
          where: { adminUserId: adminId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      }

      if (Array.isArray(payload.roles) && payload.roles.length > 0) {
        const roles = await tx.role.findMany({ where: { name: { in: payload.roles } } });
        if (roles.length === 0) {
          throw new AppError('No valid roles specified.', 400);
        }
        await tx.adminUserRole.deleteMany({ where: { adminUserId: adminId } });
        await tx.adminUserRole.createMany({
          data: roles.map((r) => ({ adminUserId: adminId, roleId: r.id })),
        });
      }

      return tx.adminUser.findUnique({
        where: { id: adminId },
        include: {
          user: { select: { id: true, email: true, fullName: true, phone: true, isActive: true } },
          roles: { include: { role: { select: { id: true, name: true } } } },
        },
      });
    });

    await recordAuditLog({
      adminUserId: actorAdminId,
      action: 'UPDATE_ADMIN',
      resourceType: 'ADMIN_USER',
      resourceId: adminId,
      details: {
        isDisabled: payload.isDisabled,
        rolesUpdated: Boolean(payload.roles),
      },
      ipAddress,
    });

    return sanitizeAdminRow(updated);
  },

  async listRoles() {
    const roles = await prisma.role.findMany({
      include: {
        permissions: { include: { permission: true } },
      },
      orderBy: { id: 'asc' },
    });

    return roles.map((role) => ({
      id: role.id,
      name: role.name,
      description: role.description,
      permissions: role.permissions.map((rp) => rp.permission.code),
    }));
  },

  async listPermissions() {
    return prisma.permission.findMany({ orderBy: { code: 'asc' } });
  },

  async updateRolePermissions(roleId, permissionCodes, actorAdminId, ipAddress) {
    const id = Number(roleId);
    const role = await prisma.role.findUnique({ where: { id } });
    if (!role) throw new AppError('Role not found.', 404);
    if (role.name === 'SUPER_ADMIN') {
      throw new AppError('SUPER_ADMIN permissions cannot be restricted.', 400);
    }

    const perms = await prisma.permission.findMany({
      where: { code: { in: permissionCodes } },
    });

    await prisma.$transaction(async (tx) => {
      await tx.rolePermission.deleteMany({ where: { roleId: id } });
      if (perms.length > 0) {
        await tx.rolePermission.createMany({
          data: perms.map((p) => ({ roleId: id, permissionId: p.id })),
        });
      }
    });

    await recordAuditLog({
      adminUserId: actorAdminId,
      action: 'UPDATE_ROLE_PERMISSIONS',
      resourceType: 'ROLE',
      resourceId: id,
      details: { roleName: role.name, permissions: perms.map((p) => p.code) },
      ipAddress,
    });

    return {
      id: role.id,
      name: role.name,
      permissions: perms.map((p) => p.code),
    };
  },
};
