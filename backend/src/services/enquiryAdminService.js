import prisma from '../config/prisma.js';
import AppError from '../utils/AppError.js';
import { parsePagination } from '../utils/pagination.js';
import { recordAuditLog } from './auditService.js';

export const enquiryAdminService = {
  async listEnquiries(query = {}) {
    const { page, limit, skip } = parsePagination(query);
    const where = {};

    if (query.status && query.status !== 'ALL') {
      where.status = String(query.status).toUpperCase();
    }
    if (query.search) {
      const q = String(query.search).trim();
      where.OR = [
        { fullName: { contains: q } },
        { email: { contains: q } },
        { company: { contains: q } },
        { subject: { contains: q } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.enquiry.findMany({
        where,
        include: {
          assignedTo: {
            select: {
              id: true,
              user: { select: { fullName: true, email: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.enquiry.count({ where }),
    ]);

    return { items, meta: { page, limit, total } };
  },

  async getEnquiryById(id) {
    const enquiryId = Number(id);
    const item = await prisma.enquiry.findUnique({
      where: { id: enquiryId },
      include: {
        assignedTo: {
          select: {
            id: true,
            user: { select: { fullName: true, email: true } },
          },
        },
      },
    });
    if (!item) throw new AppError('Enquiry not found', 404);
    return item;
  },

  async updateEnquiry(id, payload, adminId, ipAddress) {
    const enquiryId = Number(id);
    const existing = await prisma.enquiry.findUnique({ where: { id: enquiryId } });
    if (!existing) throw new AppError('Enquiry not found', 404);

    const updated = await prisma.enquiry.update({
      where: { id: enquiryId },
      data: {
        status: payload.status ?? existing.status,
        internalNotes:
          payload.internalNotes !== undefined ? payload.internalNotes : existing.internalNotes,
        assignedToId:
          payload.assignToSelf === true
            ? adminId
            : payload.assignedToId !== undefined
              ? payload.assignedToId
              : existing.assignedToId,
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            user: { select: { fullName: true, email: true } },
          },
        },
      },
    });

    await recordAuditLog({
      adminUserId: adminId,
      action: 'UPDATE_ENQUIRY',
      resourceType: 'ENQUIRY',
      resourceId: enquiryId,
      details: { status: updated.status },
      ipAddress,
    });

    return updated;
  },

  async deleteEnquiry(id, adminId, ipAddress) {
    const enquiryId = Number(id);
    await prisma.enquiry.delete({ where: { id: enquiryId } });
    await recordAuditLog({
      adminUserId: adminId,
      action: 'DELETE_ENQUIRY',
      resourceType: 'ENQUIRY',
      resourceId: enquiryId,
      ipAddress,
    });
  },
};
