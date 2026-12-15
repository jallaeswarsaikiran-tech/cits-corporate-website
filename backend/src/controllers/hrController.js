import path from 'node:path';
import { validationResult } from 'express-validator';
import asyncHandler from '../utils/asyncHandler.js';
import AppError from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { cleanupUploadedFiles, hrService } from '../services/hrService.js';

export const submitApplication = asyncHandler(async (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    await cleanupUploadedFiles(req.files);
    const formatted = result.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));
    return next(new AppError('Validation failed', 400, formatted));
  }

  const data = await hrService.submitCandidateApplication(req.body, req.files);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Candidate application submitted successfully.',
    data,
  });
});

export const trackApplicationStatus = asyncHandler(async (req, res) => {
  const data = await hrService.getApplicationStatusByReference(req.params.reference);
  return sendSuccess(res, { message: 'Application status retrieved', data });
});

// Admin Jobs
export const listAdminJobs = asyncHandler(async (_req, res) => {
  const data = await hrService.listAdminJobs();
  return sendSuccess(res, { message: 'Jobs retrieved', data });
});

export const createJob = asyncHandler(async (req, res) => {
  const data = await hrService.createJob(req.body, req.admin.id, req.ip);
  return sendSuccess(res, { statusCode: 201, message: 'Job opening created', data });
});

export const updateJob = asyncHandler(async (req, res) => {
  const data = await hrService.updateJob(req.params.id, req.body, req.admin.id, req.ip);
  return sendSuccess(res, { message: 'Job opening updated', data });
});

export const toggleJobOpen = asyncHandler(async (req, res) => {
  const data = await hrService.toggleJobOpen(
    req.params.id,
    req.body?.isOpen,
    req.admin.id,
    req.ip
  );
  return sendSuccess(res, { message: 'Job status updated', data });
});

export const deleteJob = asyncHandler(async (req, res) => {
  await hrService.deleteJob(req.params.id, req.admin.id, req.ip);
  return sendSuccess(res, { message: 'Job opening deleted' });
});

// Admin Applications & Secure Documents
export const listApplications = asyncHandler(async (req, res) => {
  const { items, meta } = await hrService.listApplications(req.query);
  return sendSuccess(res, { message: 'Candidate applications retrieved', data: items, meta });
});

export const getApplicationById = asyncHandler(async (req, res) => {
  const data = await hrService.getApplicationById(req.params.id);
  return sendSuccess(res, { message: 'Candidate application retrieved', data });
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const data = await hrService.updateApplicationStatus(
    req.params.id,
    req.body,
    req.admin.id,
    req.ip
  );
  return sendSuccess(res, { message: 'Application status updated', data });
});

export const downloadCandidateDocument = asyncHandler(async (req, res) => {
  const { filePath, originalName, mimeType } = await hrService.getSecureDocumentForDownload(
    req.params.id,
    req.admin.id,
    req.ip
  );

  const safeDownloadName = path.basename(originalName).replace(/["\r\n]/g, '_');
  const dispositionType = req.query.inline === 'true' ? 'inline' : 'attachment';

  res.setHeader('Content-Type', mimeType || 'application/octet-stream');
  res.setHeader('Content-Disposition', `${dispositionType}; filename="${safeDownloadName}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.sendFile(filePath);
});
