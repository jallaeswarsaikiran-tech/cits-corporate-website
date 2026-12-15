import fs from 'node:fs/promises';
import path from 'node:path';
import prisma from '../config/prisma.js';
import AppError from '../utils/AppError.js';
import { slugify } from '../utils/slugify.js';
import { parsePagination } from '../utils/pagination.js';
import { recordAuditLog } from './auditService.js';
import { GALLERY_UPLOAD_DIR } from '../config/upload.js';

async function generateUniqueSlug(model, baseTitle, excludeId = null) {
  const base = slugify(baseTitle) || `item-${Date.now()}`;
  let candidate = base;
  let counter = 1;
  while (true) {
    const existing = await prisma[model].findUnique({ where: { slug: candidate } });
    if (!existing || (excludeId && existing.id === excludeId)) {
      return candidate;
    }
    counter += 1;
    candidate = `${base}-${counter}`;
  }
}

export const adminCmsService = {
  async getDashboardStats(admin) {
    const roles = new Set(admin.roles || []);
    const canViewHR = roles.has('SUPER_ADMIN') || roles.has('HR_MANAGER');
    const canViewEnquiries = roles.has('SUPER_ADMIN') || roles.has('ENQUIRY_MANAGER');

    const [
      totalApplications,
      totalEnquiries,
      activeJobOpenings,
      totalServices,
      totalProjects,
      recentApplications,
      recentEnquiries,
    ] = await Promise.all([
      prisma.candidateApplication.count(),
      prisma.enquiry.count(),
      prisma.jobOpening.count({ where: { isOpen: true } }),
      prisma.service.count(),
      prisma.project.count(),
      canViewHR
        ? prisma.candidateApplication.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: {
              id: true,
              referenceNumber: true,
              fullName: true,
              email: true,
              status: true,
              createdAt: true,
              jobOpening: { select: { id: true, title: true } },
            },
          })
        : Promise.resolve([]),
      canViewEnquiries
        ? prisma.enquiry.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: {
              id: true,
              fullName: true,
              email: true,
              company: true,
              subject: true,
              status: true,
              createdAt: true,
            },
          })
        : Promise.resolve([]),
    ]);

    return {
      counts: {
        totalApplications,
        totalEnquiries,
        activeJobOpenings,
        totalServices,
        totalProjects,
      },
      recentApplications,
      recentEnquiries,
    };
  },

  // Company Content
  async listContent() {
    return prisma.companyContent.findMany({ orderBy: { id: 'asc' } });
  },

  async updateContentSection(sectionKey, payload, adminId, ipAddress) {
    const existing = await prisma.companyContent.findUnique({ where: { sectionKey } });
    if (!existing) {
      throw new AppError(`Content section '${sectionKey}' not found`, 404);
    }

    const updated = await prisma.companyContent.update({
      where: { sectionKey },
      data: {
        title: payload.title,
        subtitle: payload.subtitle ?? existing.subtitle,
        body: payload.body ?? existing.body,
        metadata: payload.metadata !== undefined ? payload.metadata : existing.metadata,
        isPublished:
          payload.isPublished !== undefined ? Boolean(payload.isPublished) : existing.isPublished,
        updatedById: adminId,
      },
    });

    await recordAuditLog({
      adminUserId: adminId,
      action: 'UPDATE_CONTENT',
      resourceType: 'COMPANY_CONTENT',
      resourceId: sectionKey,
      ipAddress,
    });

    return updated;
  },

  // Services
  async listServices(query = {}) {
    const { page, limit, skip } = parsePagination(query);
    const [items, total] = await Promise.all([
      prisma.service.findMany({
        orderBy: [{ displayOrder: 'asc' }, { id: 'asc' }],
        skip,
        take: limit,
      }),
      prisma.service.count(),
    ]);
    return { items, meta: { page, limit, total } };
  },

  async createService(payload, adminId, ipAddress) {
    const slug = await generateUniqueSlug('service', payload.title);
    const created = await prisma.service.create({
      data: {
        title: payload.title,
        slug,
        shortDescription: payload.shortDescription,
        fullDescription: payload.fullDescription || null,
        iconName: payload.iconName || 'cloud',
        imageUrl: payload.imageUrl || null,
        technologies: Array.isArray(payload.technologies) ? payload.technologies : [],
        displayOrder: Number(payload.displayOrder) || 0,
        isPublished: payload.isPublished !== undefined ? Boolean(payload.isPublished) : true,
      },
    });

    await recordAuditLog({
      adminUserId: adminId,
      action: 'CREATE_SERVICE',
      resourceType: 'SERVICE',
      resourceId: created.id,
      ipAddress,
    });
    return created;
  },

  async updateService(id, payload, adminId, ipAddress) {
    const serviceId = Number(id);
    const existing = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!existing) throw new AppError('Service not found', 404);

    const slug =
      payload.title && payload.title !== existing.title
        ? await generateUniqueSlug('service', payload.title, serviceId)
        : existing.slug;

    const updated = await prisma.service.update({
      where: { id: serviceId },
      data: {
        title: payload.title ?? existing.title,
        slug,
        shortDescription: payload.shortDescription ?? existing.shortDescription,
        fullDescription:
          payload.fullDescription !== undefined ? payload.fullDescription : existing.fullDescription,
        iconName: payload.iconName ?? existing.iconName,
        imageUrl: payload.imageUrl !== undefined ? payload.imageUrl || null : existing.imageUrl,
        technologies:
          payload.technologies !== undefined ? payload.technologies : existing.technologies,
        displayOrder:
          payload.displayOrder !== undefined ? Number(payload.displayOrder) : existing.displayOrder,
        isPublished:
          payload.isPublished !== undefined ? Boolean(payload.isPublished) : existing.isPublished,
      },
    });

    await recordAuditLog({
      adminUserId: adminId,
      action: 'UPDATE_SERVICE',
      resourceType: 'SERVICE',
      resourceId: serviceId,
      ipAddress,
    });
    return updated;
  },

  async toggleServicePublish(id, isPublished, adminId, ipAddress) {
    const serviceId = Number(id);
    const existing = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!existing) throw new AppError('Service not found', 404);

    const updated = await prisma.service.update({
      where: { id: serviceId },
      data: { isPublished: isPublished !== undefined ? Boolean(isPublished) : !existing.isPublished },
    });

    await recordAuditLog({
      adminUserId: adminId,
      action: 'TOGGLE_SERVICE_PUBLISH',
      resourceType: 'SERVICE',
      resourceId: serviceId,
      details: { isPublished: updated.isPublished },
      ipAddress,
    });
    return updated;
  },

  async deleteService(id, adminId, ipAddress) {
    const serviceId = Number(id);
    await prisma.service.delete({ where: { id: serviceId } });
    await recordAuditLog({
      adminUserId: adminId,
      action: 'DELETE_SERVICE',
      resourceType: 'SERVICE',
      resourceId: serviceId,
      ipAddress,
    });
  },

  // Projects
  async listProjects(query = {}) {
    const { page, limit, skip } = parsePagination(query);
    const [items, total] = await Promise.all([
      prisma.project.findMany({
        orderBy: [{ isFeatured: 'desc' }, { id: 'desc' }],
        skip,
        take: limit,
      }),
      prisma.project.count(),
    ]);
    return { items, meta: { page, limit, total } };
  },

  async createProject(payload, adminId, ipAddress) {
    const slug = await generateUniqueSlug('project', payload.title);
    const created = await prisma.project.create({
      data: {
        title: payload.title,
        slug,
        category: payload.category,
        description: payload.description,
        clientName: payload.clientName || null,
        imageUrl: payload.imageUrl || null,
        technologies: Array.isArray(payload.technologies) ? payload.technologies : [],
        pipelineStatus: payload.pipelineStatus || 'PLANNING',
        isFeatured: Boolean(payload.isFeatured),
        isPublished: payload.isPublished !== undefined ? Boolean(payload.isPublished) : true,
        completedAt: payload.completedAt ? new Date(payload.completedAt) : null,
      },
    });
    await recordAuditLog({
      adminUserId: adminId,
      action: 'CREATE_PROJECT',
      resourceType: 'PROJECT',
      resourceId: created.id,
      ipAddress,
    });
    return created;
  },

  async updateProject(id, payload, adminId, ipAddress) {
    const projectId = Number(id);
    const existing = await prisma.project.findUnique({ where: { id: projectId } });
    if (!existing) throw new AppError('Project not found', 404);

    const slug =
      payload.title && payload.title !== existing.title
        ? await generateUniqueSlug('project', payload.title, projectId)
        : existing.slug;

    const updated = await prisma.project.update({
      where: { id: projectId },
      data: {
        title: payload.title ?? existing.title,
        slug,
        category: payload.category ?? existing.category,
        description: payload.description ?? existing.description,
        clientName: payload.clientName !== undefined ? payload.clientName || null : existing.clientName,
        imageUrl: payload.imageUrl !== undefined ? payload.imageUrl || null : existing.imageUrl,
        technologies:
          payload.technologies !== undefined ? payload.technologies : existing.technologies,
        pipelineStatus: payload.pipelineStatus ?? existing.pipelineStatus,
        isFeatured:
          payload.isFeatured !== undefined ? Boolean(payload.isFeatured) : existing.isFeatured,
        isPublished:
          payload.isPublished !== undefined ? Boolean(payload.isPublished) : existing.isPublished,
      },
    });
    await recordAuditLog({
      adminUserId: adminId,
      action: 'UPDATE_PROJECT',
      resourceType: 'PROJECT',
      resourceId: projectId,
      ipAddress,
    });
    return updated;
  },

  async updateProjectStatus(id, pipelineStatus, adminId, ipAddress) {
    const projectId = Number(id);
    const updated = await prisma.project.update({
      where: { id: projectId },
      data: { pipelineStatus },
    });
    await recordAuditLog({
      adminUserId: adminId,
      action: 'UPDATE_PROJECT_STATUS',
      resourceType: 'PROJECT',
      resourceId: projectId,
      details: { pipelineStatus },
      ipAddress,
    });
    return updated;
  },

  async deleteProject(id, adminId, ipAddress) {
    const projectId = Number(id);
    await prisma.project.delete({ where: { id: projectId } });
    await recordAuditLog({
      adminUserId: adminId,
      action: 'DELETE_PROJECT',
      resourceType: 'PROJECT',
      resourceId: projectId,
      ipAddress,
    });
  },

  // Gallery
  async listGallery() {
    return prisma.galleryItem.findMany({
      orderBy: [{ displayOrder: 'asc' }, { id: 'desc' }],
    });
  },

  async createGalleryItem(payload, file, adminId, ipAddress) {
    const imageUrl = file
      ? `/api/media/gallery/${file.filename}`
      : payload.imageUrl || null;

    const created = await prisma.galleryItem.create({
      data: {
        title: payload.title,
        category: payload.category,
        caption: payload.caption || null,
        imageUrl,
        altText: payload.altText || payload.title,
        displayOrder: Number(payload.displayOrder) || 0,
        isPublished: payload.isPublished !== undefined ? payload.isPublished !== 'false' && Boolean(payload.isPublished) : true,
      },
    });
    await recordAuditLog({
      adminUserId: adminId,
      action: 'CREATE_GALLERY_ITEM',
      resourceType: 'GALLERY',
      resourceId: created.id,
      ipAddress,
    });
    return created;
  },

  async updateGalleryItem(id, payload, file, adminId, ipAddress) {
    const itemId = Number(id);
    const existing = await prisma.galleryItem.findUnique({ where: { id: itemId } });
    if (!existing) throw new AppError('Gallery item not found', 404);

    let nextImageUrl = existing.imageUrl;
    if (file) {
      nextImageUrl = `/api/media/gallery/${file.filename}`;
    } else if (payload.imageUrl !== undefined) {
      nextImageUrl = payload.imageUrl || null;
    }

    const updated = await prisma.galleryItem.update({
      where: { id: itemId },
      data: {
        title: payload.title ?? existing.title,
        category: payload.category ?? existing.category,
        caption: payload.caption !== undefined ? payload.caption || null : existing.caption,
        imageUrl: nextImageUrl,
        altText: payload.altText !== undefined ? payload.altText || null : existing.altText,
        displayOrder:
          payload.displayOrder !== undefined ? Number(payload.displayOrder) : existing.displayOrder,
        isPublished:
          payload.isPublished !== undefined
            ? payload.isPublished !== 'false' && Boolean(payload.isPublished)
            : existing.isPublished,
      },
    });

    await recordAuditLog({
      adminUserId: adminId,
      action: 'UPDATE_GALLERY_ITEM',
      resourceType: 'GALLERY',
      resourceId: itemId,
      ipAddress,
    });
    return updated;
  },

  async deleteGalleryItem(id, adminId, ipAddress) {
    const itemId = Number(id);
    const existing = await prisma.galleryItem.findUnique({ where: { id: itemId } });
    if (!existing) throw new AppError('Gallery item not found', 404);

    await prisma.galleryItem.delete({ where: { id: itemId } });

    if (existing.imageUrl && existing.imageUrl.startsWith('/api/media/gallery/')) {
      const filename = path.basename(existing.imageUrl);
      const filePath = path.join(GALLERY_UPLOAD_DIR, filename);
      await fs.unlink(filePath).catch(() => {});
    }

    await recordAuditLog({
      adminUserId: adminId,
      action: 'DELETE_GALLERY_ITEM',
      resourceType: 'GALLERY',
      resourceId: itemId,
      ipAddress,
    });
  },

  // Press Releases
  async listPressReleases(query = {}) {
    const { page, limit, skip } = parsePagination(query);
    const [items, total] = await Promise.all([
      prisma.pressRelease.findMany({
        orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
        skip,
        take: limit,
      }),
      prisma.pressRelease.count(),
    ]);
    return { items, meta: { page, limit, total } };
  },

  async createPressRelease(payload, adminId, ipAddress) {
    const slug = await generateUniqueSlug('pressRelease', payload.title);
    const isPublished = payload.isPublished !== undefined ? Boolean(payload.isPublished) : true;
    const created = await prisma.pressRelease.create({
      data: {
        title: payload.title,
        slug,
        summary: payload.summary,
        content: payload.content,
        featuredImage: payload.featuredImage || null,
        isPublished,
        publishedAt: payload.publishedAt
          ? new Date(payload.publishedAt)
          : isPublished
            ? new Date()
            : null,
        authorId: adminId,
      },
    });

    await recordAuditLog({
      adminUserId: adminId,
      action: 'CREATE_PRESS_RELEASE',
      resourceType: 'PRESS_RELEASE',
      resourceId: created.id,
      ipAddress,
    });
    return created;
  },

  async updatePressRelease(id, payload, adminId, ipAddress) {
    const articleId = Number(id);
    const existing = await prisma.pressRelease.findUnique({ where: { id: articleId } });
    if (!existing) throw new AppError('Press release not found', 404);

    const slug =
      payload.title && payload.title !== existing.title
        ? await generateUniqueSlug('pressRelease', payload.title, articleId)
        : existing.slug;

    const isPublished =
      payload.isPublished !== undefined ? Boolean(payload.isPublished) : existing.isPublished;

    const updated = await prisma.pressRelease.update({
      where: { id: articleId },
      data: {
        title: payload.title ?? existing.title,
        slug,
        summary: payload.summary ?? existing.summary,
        content: payload.content ?? existing.content,
        featuredImage:
          payload.featuredImage !== undefined
            ? payload.featuredImage || null
            : existing.featuredImage,
        isPublished,
        publishedAt: payload.publishedAt
          ? new Date(payload.publishedAt)
          : isPublished && !existing.publishedAt
            ? new Date()
            : existing.publishedAt,
      },
    });

    await recordAuditLog({
      adminUserId: adminId,
      action: 'UPDATE_PRESS_RELEASE',
      resourceType: 'PRESS_RELEASE',
      resourceId: articleId,
      ipAddress,
    });
    return updated;
  },

  async togglePressReleasePublish(id, isPublished, adminId, ipAddress) {
    const articleId = Number(id);
    const existing = await prisma.pressRelease.findUnique({ where: { id: articleId } });
    if (!existing) throw new AppError('Press release not found', 404);

    const nextPublished =
      isPublished !== undefined ? Boolean(isPublished) : !existing.isPublished;

    const updated = await prisma.pressRelease.update({
      where: { id: articleId },
      data: {
        isPublished: nextPublished,
        publishedAt: nextPublished && !existing.publishedAt ? new Date() : existing.publishedAt,
      },
    });

    await recordAuditLog({
      adminUserId: adminId,
      action: 'TOGGLE_PRESS_PUBLISH',
      resourceType: 'PRESS_RELEASE',
      resourceId: articleId,
      details: { isPublished: updated.isPublished },
      ipAddress,
    });
    return updated;
  },

  async deletePressRelease(id, adminId, ipAddress) {
    const articleId = Number(id);
    await prisma.pressRelease.delete({ where: { id: articleId } });
    await recordAuditLog({
      adminUserId: adminId,
      action: 'DELETE_PRESS_RELEASE',
      resourceType: 'PRESS_RELEASE',
      resourceId: articleId,
      ipAddress,
    });
  },

  // Clients & Partners
  async listClientsPartners() {
    return prisma.clientPartner.findMany({
      orderBy: [{ displayOrder: 'asc' }, { id: 'desc' }],
    });
  },

  async createClientPartner(payload, adminId, ipAddress) {
    const created = await prisma.clientPartner.create({
      data: {
        name: payload.name,
        type: payload.type || 'CLIENT',
        category: payload.category,
        logoUrl: payload.logoUrl || null,
        description: payload.description,
        websiteUrl: payload.websiteUrl || null,
        displayOrder: Number(payload.displayOrder) || 0,
        isPublished: payload.isPublished !== undefined ? Boolean(payload.isPublished) : true,
      },
    });
    await recordAuditLog({
      adminUserId: adminId,
      action: 'CREATE_CLIENT_PARTNER',
      resourceType: 'CLIENT_PARTNER',
      resourceId: created.id,
      ipAddress,
    });
    return created;
  },

  async updateClientPartner(id, payload, adminId, ipAddress) {
    const entryId = Number(id);
    const existing = await prisma.clientPartner.findUnique({ where: { id: entryId } });
    if (!existing) throw new AppError('Client/Partner entry not found', 404);

    const updated = await prisma.clientPartner.update({
      where: { id: entryId },
      data: {
        name: payload.name ?? existing.name,
        type: payload.type ?? existing.type,
        category: payload.category ?? existing.category,
        logoUrl: payload.logoUrl !== undefined ? payload.logoUrl || null : existing.logoUrl,
        description: payload.description ?? existing.description,
        websiteUrl:
          payload.websiteUrl !== undefined ? payload.websiteUrl || null : existing.websiteUrl,
        displayOrder:
          payload.displayOrder !== undefined ? Number(payload.displayOrder) : existing.displayOrder,
        isPublished:
          payload.isPublished !== undefined ? Boolean(payload.isPublished) : existing.isPublished,
      },
    });
    await recordAuditLog({
      adminUserId: adminId,
      action: 'UPDATE_CLIENT_PARTNER',
      resourceType: 'CLIENT_PARTNER',
      resourceId: entryId,
      ipAddress,
    });
    return updated;
  },

  async deleteClientPartner(id, adminId, ipAddress) {
    const entryId = Number(id);
    await prisma.clientPartner.delete({ where: { id: entryId } });
    await recordAuditLog({
      adminUserId: adminId,
      action: 'DELETE_CLIENT_PARTNER',
      resourceType: 'CLIENT_PARTNER',
      resourceId: entryId,
      ipAddress,
    });
  },
};
