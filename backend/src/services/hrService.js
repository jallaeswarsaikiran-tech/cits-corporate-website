import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import prisma from '../config/prisma.js';
import AppError from '../utils/AppError.js';
import { slugify } from '../utils/slugify.js';
import { parsePagination } from '../utils/pagination.js';
import { recordAuditLog } from './auditService.js';
import { CANDIDATES_UPLOAD_DIR } from '../config/upload.js';

export async function cleanupUploadedFiles(files) {
  if (!files) return;
  const allFiles = [
    ...(Array.isArray(files.resume) ? files.resume : []),
    ...(Array.isArray(files.additionalDocument) ? files.additionalDocument : []),
  ];
  await Promise.all(
    allFiles.map((file) =>
      file?.path ? fs.unlink(file.path).catch(() => {}) : Promise.resolve()
    )
  );
}

async function generateUniqueJobSlug(title, excludeId = null) {
  const base = slugify(title) || `job-${Date.now()}`;
  let candidate = base;
  let counter = 1;
  while (true) {
    const existing = await prisma.jobOpening.findUnique({ where: { slug: candidate } });
    if (!existing || (excludeId && existing.id === excludeId)) {
      return candidate;
    }
    counter += 1;
    candidate = `${base}-${counter}`;
  }
}

async function generateReferenceNumber() {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const ref = `CITS-${year}-${suffix}`;
    const exists = await prisma.candidateApplication.findUnique({
      where: { referenceNumber: ref },
    });
    if (!exists) return ref;
  }
  return `CITS-${year}-${Date.now()}`;
}

function parseSkillsList(rawSkills) {
  if (Array.isArray(rawSkills)) return rawSkills.map((s) => String(s).trim()).filter(Boolean);
  return String(rawSkills || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export const hrService = {
  async submitCandidateApplication(payload, files) {
    const resumeFile = files?.resume?.[0];
    const extraFile = files?.additionalDocument?.[0];

    if (!resumeFile) {
      await cleanupUploadedFiles(files);
      throw new AppError('Resume / CV upload is required.', 400);
    }

    const jobOpeningId = Number(payload.jobOpeningId);
    const job = await prisma.jobOpening.findUnique({ where: { id: jobOpeningId } });
    if (!job || !job.isOpen) {
      await cleanupUploadedFiles(files);
      throw new AppError('Selected job opening is not available or is currently closed.', 400);
    }

    const email = payload.email.toLowerCase();
    const existingApplication = await prisma.candidateApplication.findUnique({
      where: {
        jobOpeningId_email: { jobOpeningId, email },
      },
    });
    if (existingApplication) {
      await cleanupUploadedFiles(files);
      throw new AppError(
        `An application for "${job.title}" has already been submitted with this email (Ref: ${existingApplication.referenceNumber}).`,
        409
      );
    }

    const referenceNumber = await generateReferenceNumber();
    const skills = parseSkillsList(payload.skills);
    const yearsOfExperience =
      payload.experienceStatus === 'EXPERIENCED' && payload.yearsOfExperience !== undefined
        ? Number(payload.yearsOfExperience)
        : null;

    try {
      const created = await prisma.$transaction(async (tx) => {
        let candidateUser = await tx.user.findUnique({ where: { email } });
        if (!candidateUser) {
          candidateUser = await tx.user.create({
            data: {
              email,
              fullName: payload.fullName,
              phone: payload.phone,
              userType: 'CANDIDATE',
              isActive: true,
            },
          });
        }

        const application = await tx.candidateApplication.create({
          data: {
            referenceNumber,
            jobOpeningId,
            userId: candidateUser.id,
            fullName: payload.fullName,
            email,
            phone: payload.phone,
            address: payload.address,
            education: payload.education,
            skills,
            experienceStatus: payload.experienceStatus,
            yearsOfExperience,
            coverLetter: payload.coverLetter || null,
            status: 'PENDING',
          },
        });

        const docsToCreate = [
          {
            applicationId: application.id,
            documentType: 'RESUME',
            originalName: path.basename(resumeFile.originalname || 'resume.pdf').slice(0, 255),
            storedFilename: resumeFile.filename,
            storagePath: `candidates/${resumeFile.filename}`,
            mimeType: resumeFile.mimetype,
            sizeBytes: resumeFile.size,
          },
        ];

        if (extraFile) {
          docsToCreate.push({
            applicationId: application.id,
            documentType: 'SUPPORTING',
            originalName: path.basename(extraFile.originalname || 'supporting').slice(0, 255),
            storedFilename: extraFile.filename,
            storagePath: `candidates/${extraFile.filename}`,
            mimeType: extraFile.mimetype,
            sizeBytes: extraFile.size,
          });
        }

        await tx.candidateDocument.createMany({ data: docsToCreate });

        return application;
      });

      return {
        id: created.id,
        referenceNumber: created.referenceNumber,
        jobTitle: job.title,
        status: created.status,
        createdAt: created.createdAt,
      };
    } catch (err) {
      await cleanupUploadedFiles(files);
      throw err;
    }
  },

  async getApplicationStatusByReference(referenceNumber) {
    const app = await prisma.candidateApplication.findUnique({
      where: { referenceNumber: String(referenceNumber).trim() },
      select: {
        referenceNumber: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        jobOpening: { select: { title: true, department: true } },
      },
    });

    if (!app) {
      throw new AppError('No application found for the provided reference number.', 404);
    }

    return {
      referenceNumber: app.referenceNumber,
      status: app.status,
      jobTitle: app.jobOpening?.title || null,
      department: app.jobOpening?.department || null,
      createdAt: app.createdAt,
      updatedAt: app.updatedAt,
    };
  },

  // Admin Jobs Management
  async listAdminJobs() {
    return prisma.jobOpening.findMany({
      include: {
        _count: { select: { applications: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  async createJob(payload, adminId, ipAddress) {
    const slug = await generateUniqueJobSlug(payload.title);
    const created = await prisma.jobOpening.create({
      data: {
        title: payload.title,
        slug,
        department: payload.department,
        location: payload.location,
        employmentType: payload.employmentType || 'FULL_TIME',
        experienceLevel: payload.experienceLevel || null,
        description: payload.description,
        requirements: Array.isArray(payload.requirements) ? payload.requirements : [],
        responsibilities: Array.isArray(payload.responsibilities) ? payload.responsibilities : [],
        isOpen: payload.isOpen !== undefined ? Boolean(payload.isOpen) : true,
        closingDate: payload.closingDate ? new Date(payload.closingDate) : null,
      },
    });

    await recordAuditLog({
      adminUserId: adminId,
      action: 'CREATE_JOB',
      resourceType: 'JOB_OPENING',
      resourceId: created.id,
      ipAddress,
    });
    return created;
  },

  async updateJob(id, payload, adminId, ipAddress) {
    const jobId = Number(id);
    const existing = await prisma.jobOpening.findUnique({ where: { id: jobId } });
    if (!existing) throw new AppError('Job opening not found', 404);

    const slug =
      payload.title && payload.title !== existing.title
        ? await generateUniqueJobSlug(payload.title, jobId)
        : existing.slug;

    const updated = await prisma.jobOpening.update({
      where: { id: jobId },
      data: {
        title: payload.title ?? existing.title,
        slug,
        department: payload.department ?? existing.department,
        location: payload.location ?? existing.location,
        employmentType: payload.employmentType ?? existing.employmentType,
        experienceLevel:
          payload.experienceLevel !== undefined
            ? payload.experienceLevel || null
            : existing.experienceLevel,
        description: payload.description ?? existing.description,
        requirements:
          payload.requirements !== undefined ? payload.requirements : existing.requirements,
        responsibilities:
          payload.responsibilities !== undefined
            ? payload.responsibilities
            : existing.responsibilities,
        isOpen: payload.isOpen !== undefined ? Boolean(payload.isOpen) : existing.isOpen,
        closingDate:
          payload.closingDate !== undefined
            ? payload.closingDate
              ? new Date(payload.closingDate)
              : null
            : existing.closingDate,
      },
    });

    await recordAuditLog({
      adminUserId: adminId,
      action: 'UPDATE_JOB',
      resourceType: 'JOB_OPENING',
      resourceId: jobId,
      ipAddress,
    });
    return updated;
  },

  async toggleJobOpen(id, isOpen, adminId, ipAddress) {
    const jobId = Number(id);
    const existing = await prisma.jobOpening.findUnique({ where: { id: jobId } });
    if (!existing) throw new AppError('Job opening not found', 404);

    const updated = await prisma.jobOpening.update({
      where: { id: jobId },
      data: { isOpen: isOpen !== undefined ? Boolean(isOpen) : !existing.isOpen },
    });

    await recordAuditLog({
      adminUserId: adminId,
      action: 'TOGGLE_JOB_STATUS',
      resourceType: 'JOB_OPENING',
      resourceId: jobId,
      details: { isOpen: updated.isOpen },
      ipAddress,
    });
    return updated;
  },

  async deleteJob(id, adminId, ipAddress) {
    const jobId = Number(id);
    const appCount = await prisma.candidateApplication.count({ where: { jobOpeningId: jobId } });
    if (appCount > 0) {
      throw new AppError(
        'Cannot delete a job opening that has candidate applications. Close the job instead.',
        409
      );
    }

    await prisma.jobOpening.delete({ where: { id: jobId } });
    await recordAuditLog({
      adminUserId: adminId,
      action: 'DELETE_JOB',
      resourceType: 'JOB_OPENING',
      resourceId: jobId,
      ipAddress,
    });
  },

  // Admin Candidate Applications Management
  async listApplications(query = {}) {
    const { page, limit, skip } = parsePagination(query);
    const where = {};

    if (query.status && query.status !== 'ALL') {
      where.status = String(query.status).toUpperCase();
    }
    if (query.jobOpeningId && query.jobOpeningId !== 'ALL') {
      where.jobOpeningId = Number(query.jobOpeningId);
    }
    if (query.search) {
      const q = String(query.search).trim();
      where.OR = [
        { fullName: { contains: q } },
        { email: { contains: q } },
        { referenceNumber: { contains: q } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.candidateApplication.findMany({
        where,
        include: {
          jobOpening: { select: { id: true, title: true, department: true } },
          documents: {
            select: {
              id: true,
              documentType: true,
              originalName: true,
              mimeType: true,
              sizeBytes: true,
              createdAt: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.candidateApplication.count({ where }),
    ]);

    return { items, meta: { page, limit, total } };
  },

  async getApplicationById(id) {
    const applicationId = Number(id);
    const app = await prisma.candidateApplication.findUnique({
      where: { id: applicationId },
      include: {
        jobOpening: { select: { id: true, title: true, department: true, location: true } },
        documents: {
          select: {
            id: true,
            documentType: true,
            originalName: true,
            mimeType: true,
            sizeBytes: true,
            createdAt: true,
          },
        },
      },
    });
    if (!app) throw new AppError('Candidate application not found', 404);
    return app;
  },

  async updateApplicationStatus(id, payload, adminId, ipAddress) {
    const applicationId = Number(id);
    const existing = await prisma.candidateApplication.findUnique({ where: { id: applicationId } });
    if (!existing) throw new AppError('Candidate application not found', 404);

    const updated = await prisma.candidateApplication.update({
      where: { id: applicationId },
      data: {
        status: payload.status ?? existing.status,
        reviewerNotes:
          payload.reviewerNotes !== undefined ? payload.reviewerNotes : existing.reviewerNotes,
      },
      include: {
        jobOpening: { select: { id: true, title: true, department: true } },
        documents: {
          select: {
            id: true,
            documentType: true,
            originalName: true,
            mimeType: true,
            sizeBytes: true,
            createdAt: true,
          },
        },
      },
    });

    await recordAuditLog({
      adminUserId: adminId,
      action: 'UPDATE_APPLICATION_STATUS',
      resourceType: 'CANDIDATE_APPLICATION',
      resourceId: applicationId,
      details: { status: updated.status },
      ipAddress,
    });

    return updated;
  },

  async getSecureDocumentForDownload(docId, adminId, ipAddress) {
    const id = Number(docId);
    const doc = await prisma.candidateDocument.findUnique({ where: { id } });
    if (!doc) throw new AppError('Document not found', 404);

    const safeFilename = path.basename(doc.storedFilename);
    const resolvedPath = path.resolve(CANDIDATES_UPLOAD_DIR, safeFilename);
    const baseResolved = path.resolve(CANDIDATES_UPLOAD_DIR);

    if (!resolvedPath.startsWith(baseResolved + path.sep)) {
      throw new AppError('Invalid document path', 400);
    }

    try {
      await fs.access(resolvedPath);
    } catch {
      throw new AppError('Document file missing from secure storage', 404);
    }

    await recordAuditLog({
      adminUserId: adminId,
      action: 'DOWNLOAD_CANDIDATE_DOCUMENT',
      resourceType: 'CANDIDATE_DOCUMENT',
      resourceId: id,
      ipAddress,
    });

    return {
      filePath: resolvedPath,
      originalName: doc.originalName,
      mimeType: doc.mimeType,
    };
  },
};
