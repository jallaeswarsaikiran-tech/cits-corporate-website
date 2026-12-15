import prisma from '../config/prisma.js';

export async function recordAuditLog({
  adminUserId = null,
  action,
  resourceType,
  resourceId = null,
  details = null,
  ipAddress = null,
}) {
  try {
    await prisma.auditLog.create({
      data: {
        adminUserId,
        action,
        resourceType,
        resourceId: resourceId !== null ? String(resourceId) : null,
        details: details || undefined,
        ipAddress,
      },
    });
  } catch (err) {
    console.error('Audit log write failed:', err.message);
  }
}
