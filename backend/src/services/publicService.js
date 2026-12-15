import prisma from '../config/prisma.js';
import AppError from '../utils/AppError.js';
import { parsePagination } from '../utils/pagination.js';

function isNumericId(val) {
  return /^\d+$/.test(String(val));
}

export const publicService = {
  async getAllContent() {
    const rows = await prisma.companyContent.findMany({
      where: { isPublished: true },
      select: {
        id: true,
        sectionKey: true,
        title: true,
        subtitle: true,
        body: true,
        metadata: true,
        updatedAt: true,
      },
      orderBy: { id: 'asc' },
    });

    return rows.reduce((acc, item) => {
      acc[item.sectionKey] = item;
      return acc;
    }, {});
  },

  async getContentBySection(sectionKey) {
    const content = await prisma.companyContent.findFirst({
      where: { sectionKey, isPublished: true },
      select: {
        id: true,
        sectionKey: true,
        title: true,
        subtitle: true,
        body: true,
        metadata: true,
        updatedAt: true,
      },
    });
    if (!content) {
      throw new AppError(`Content section '${sectionKey}' not found`, 404);
    }
    return content;
  },

  async getServices(query = {}) {
    const { page, limit, skip } = parsePagination(query);
    const where = { isPublished: true };
    if (query.search) {
      const q = String(query.search).trim();
      where.OR = [
        { title: { contains: q } },
        { shortDescription: { contains: q } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.service.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          shortDescription: true,
          fullDescription: true,
          iconName: true,
          imageUrl: true,
          technologies: true,
          displayOrder: true,
        },
        orderBy: [{ displayOrder: 'asc' }, { id: 'asc' }],
        skip,
        take: limit,
      }),
      prisma.service.count({ where }),
    ]);

    return { items, meta: { page, limit, total } };
  },

  async getServiceById(idOrSlug) {
    const where = isNumericId(idOrSlug)
      ? { id: Number(idOrSlug), isPublished: true }
      : { slug: String(idOrSlug), isPublished: true };

    const service = await prisma.service.findFirst({
      where,
      select: {
        id: true,
        title: true,
        slug: true,
        shortDescription: true,
        fullDescription: true,
        iconName: true,
        imageUrl: true,
        technologies: true,
        displayOrder: true,
      },
    });

    if (!service) throw new AppError('Service not found', 404);
    return service;
  },

  async getProjects(query = {}) {
    const { page, limit, skip } = parsePagination(query);
    const where = { isPublished: true };

    if (query.category && query.category !== 'ALL') {
      where.category = String(query.category);
    }
    if (query.status && query.status !== 'ALL') {
      where.pipelineStatus = String(query.status).toUpperCase();
    }
    if (query.featured === 'true') {
      where.isFeatured = true;
    }
    if (query.search) {
      const q = String(query.search).trim();
      where.OR = [{ title: { contains: q } }, { description: { contains: q } }];
    }

    const [items, total] = await Promise.all([
      prisma.project.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          category: true,
          description: true,
          clientName: true,
          imageUrl: true,
          technologies: true,
          pipelineStatus: true,
          isFeatured: true,
          completedAt: true,
          createdAt: true,
        },
        orderBy: [{ isFeatured: 'desc' }, { id: 'asc' }],
        skip,
        take: limit,
      }),
      prisma.project.count({ where }),
    ]);

    return { items, meta: { page, limit, total } };
  },

  async getProjectById(idOrSlug) {
    const where = isNumericId(idOrSlug)
      ? { id: Number(idOrSlug), isPublished: true }
      : { slug: String(idOrSlug), isPublished: true };

    const project = await prisma.project.findFirst({
      where,
      select: {
        id: true,
        title: true,
        slug: true,
        category: true,
        description: true,
        clientName: true,
        imageUrl: true,
        technologies: true,
        pipelineStatus: true,
        isFeatured: true,
        completedAt: true,
        createdAt: true,
      },
    });
    if (!project) throw new AppError('Project not found', 404);
    return project;
  },

  async getGallery(query = {}) {
    const { page, limit, skip } = parsePagination(query);
    const where = { isPublished: true };
    if (query.category && query.category !== 'ALL') {
      where.category = String(query.category);
    }

    const [items, total] = await Promise.all([
      prisma.galleryItem.findMany({
        where,
        select: {
          id: true,
          title: true,
          category: true,
          caption: true,
          imageUrl: true,
          altText: true,
          displayOrder: true,
          createdAt: true,
        },
        orderBy: [{ displayOrder: 'asc' }, { id: 'desc' }],
        skip,
        take: limit,
      }),
      prisma.galleryItem.count({ where }),
    ]);

    return { items, meta: { page, limit, total } };
  },

  async getPressReleases(query = {}) {
    const { page, limit, skip } = parsePagination(query);
    const where = { isPublished: true };
    if (query.search) {
      const q = String(query.search).trim();
      where.OR = [{ title: { contains: q } }, { summary: { contains: q } }];
    }

    const [items, total] = await Promise.all([
      prisma.pressRelease.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          summary: true,
          content: true,
          featuredImage: true,
          publishedAt: true,
          createdAt: true,
        },
        orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
        skip,
        take: limit,
      }),
      prisma.pressRelease.count({ where }),
    ]);

    return { items, meta: { page, limit, total } };
  },

  async getPressReleaseById(idOrSlug) {
    const where = isNumericId(idOrSlug)
      ? { id: Number(idOrSlug), isPublished: true }
      : { slug: String(idOrSlug), isPublished: true };

    const article = await prisma.pressRelease.findFirst({
      where,
      select: {
        id: true,
        title: true,
        slug: true,
        summary: true,
        content: true,
        featuredImage: true,
        publishedAt: true,
        createdAt: true,
      },
    });

    if (!article) throw new AppError('Press release not found', 404);
    return article;
  },

  async getJobs(query = {}) {
    const { page, limit, skip } = parsePagination(query);
    const where = { isOpen: true };

    if (query.department && query.department !== 'ALL') {
      where.department = String(query.department);
    }
    if (query.employmentType && query.employmentType !== 'ALL') {
      where.employmentType = String(query.employmentType).toUpperCase();
    }
    if (query.search) {
      const q = String(query.search).trim();
      where.OR = [{ title: { contains: q } }, { description: { contains: q } }];
    }

    const [items, total] = await Promise.all([
      prisma.jobOpening.findMany({
        where,
        select: {
          id: true,
          title: true,
          slug: true,
          department: true,
          location: true,
          employmentType: true,
          experienceLevel: true,
          description: true,
          requirements: true,
          responsibilities: true,
          isOpen: true,
          closingDate: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.jobOpening.count({ where }),
    ]);

    return { items, meta: { page, limit, total } };
  },

  async getJobById(idOrSlug) {
    const where = isNumericId(idOrSlug)
      ? { id: Number(idOrSlug), isOpen: true }
      : { slug: String(idOrSlug), isOpen: true };

    const job = await prisma.jobOpening.findFirst({
      where,
      select: {
        id: true,
        title: true,
        slug: true,
        department: true,
        location: true,
        employmentType: true,
        experienceLevel: true,
        description: true,
        requirements: true,
        responsibilities: true,
        isOpen: true,
        closingDate: true,
        createdAt: true,
      },
    });
    if (!job) throw new AppError('Job opening not found', 404);
    return job;
  },

  async getClientsPartners(query = {}) {
    const where = { isPublished: true };
    if (query.type && ['CLIENT', 'PARTNER'].includes(String(query.type).toUpperCase())) {
      where.type = String(query.type).toUpperCase();
    }

    return prisma.clientPartner.findMany({
      where,
      select: {
        id: true,
        name: true,
        type: true,
        category: true,
        logoUrl: true,
        description: true,
        websiteUrl: true,
        displayOrder: true,
      },
      orderBy: [{ displayOrder: 'asc' }, { id: 'asc' }],
    });
  },

  async createEnquiry(payload) {
    return prisma.enquiry.create({
      data: {
        fullName: payload.fullName,
        email: payload.email,
        phone: payload.phone || null,
        company: payload.company || null,
        subject: payload.subject,
        message: payload.message,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        subject: true,
        status: true,
        createdAt: true,
      },
    });
  },
};
