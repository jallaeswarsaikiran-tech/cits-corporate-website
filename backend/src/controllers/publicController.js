import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { publicService } from '../services/publicService.js';

export const getAllContent = asyncHandler(async (_req, res) => {
  const data = await publicService.getAllContent();
  return sendSuccess(res, { message: 'Company content retrieved', data });
});

export const getContentBySection = asyncHandler(async (req, res) => {
  const data = await publicService.getContentBySection(req.params.section);
  return sendSuccess(res, { message: 'Content section retrieved', data });
});

export const getServices = asyncHandler(async (req, res) => {
  const { items, meta } = await publicService.getServices(req.query);
  return sendSuccess(res, { message: 'Services retrieved', data: items, meta });
});

export const getServiceById = asyncHandler(async (req, res) => {
  const data = await publicService.getServiceById(req.params.id);
  return sendSuccess(res, { message: 'Service retrieved', data });
});

export const getProjects = asyncHandler(async (req, res) => {
  const { items, meta } = await publicService.getProjects(req.query);
  return sendSuccess(res, { message: 'Projects retrieved', data: items, meta });
});

export const getProjectById = asyncHandler(async (req, res) => {
  const data = await publicService.getProjectById(req.params.id);
  return sendSuccess(res, { message: 'Project retrieved', data });
});

export const getGallery = asyncHandler(async (req, res) => {
  const { items, meta } = await publicService.getGallery(req.query);
  return sendSuccess(res, { message: 'Gallery items retrieved', data: items, meta });
});

export const getPressReleases = asyncHandler(async (req, res) => {
  const { items, meta } = await publicService.getPressReleases(req.query);
  return sendSuccess(res, { message: 'Press releases retrieved', data: items, meta });
});

export const getPressReleaseById = asyncHandler(async (req, res) => {
  const data = await publicService.getPressReleaseById(req.params.id);
  return sendSuccess(res, { message: 'Press release retrieved', data });
});

export const getJobs = asyncHandler(async (req, res) => {
  const { items, meta } = await publicService.getJobs(req.query);
  return sendSuccess(res, { message: 'Job openings retrieved', data: items, meta });
});

export const getJobById = asyncHandler(async (req, res) => {
  const data = await publicService.getJobById(req.params.id);
  return sendSuccess(res, { message: 'Job opening retrieved', data });
});

export const getClientsPartners = asyncHandler(async (req, res) => {
  const data = await publicService.getClientsPartners(req.query);
  return sendSuccess(res, { message: 'Clients and partners retrieved', data });
});

export const submitEnquiry = asyncHandler(async (req, res) => {
  const data = await publicService.createEnquiry(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Your enquiry has been submitted successfully.',
    data,
  });
});
