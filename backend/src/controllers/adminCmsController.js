import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { adminCmsService } from '../services/adminCmsService.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const data = await adminCmsService.getDashboardStats(req.admin);
  return sendSuccess(res, { message: 'Dashboard statistics retrieved', data });
});

export const listContent = asyncHandler(async (_req, res) => {
  const data = await adminCmsService.listContent();
  return sendSuccess(res, { message: 'Content sections retrieved', data });
});

export const updateContentSection = asyncHandler(async (req, res) => {
  const data = await adminCmsService.updateContentSection(
    req.params.section,
    req.body,
    req.admin.id,
    req.ip
  );
  return sendSuccess(res, { message: 'Content section updated', data });
});

export const listServices = asyncHandler(async (req, res) => {
  const { items, meta } = await adminCmsService.listServices(req.query);
  return sendSuccess(res, { message: 'Services retrieved', data: items, meta });
});

export const createService = asyncHandler(async (req, res) => {
  const data = await adminCmsService.createService(req.body, req.admin.id, req.ip);
  return sendSuccess(res, { statusCode: 201, message: 'Service created', data });
});

export const updateService = asyncHandler(async (req, res) => {
  const data = await adminCmsService.updateService(req.params.id, req.body, req.admin.id, req.ip);
  return sendSuccess(res, { message: 'Service updated', data });
});

export const toggleServicePublish = asyncHandler(async (req, res) => {
  const data = await adminCmsService.toggleServicePublish(
    req.params.id,
    req.body?.isPublished,
    req.admin.id,
    req.ip
  );
  return sendSuccess(res, { message: 'Service publish status updated', data });
});

export const deleteService = asyncHandler(async (req, res) => {
  await adminCmsService.deleteService(req.params.id, req.admin.id, req.ip);
  return sendSuccess(res, { message: 'Service deleted' });
});

export const listProjects = asyncHandler(async (req, res) => {
  const { items, meta } = await adminCmsService.listProjects(req.query);
  return sendSuccess(res, { message: 'Projects retrieved', data: items, meta });
});

export const createProject = asyncHandler(async (req, res) => {
  const data = await adminCmsService.createProject(req.body, req.admin.id, req.ip);
  return sendSuccess(res, { statusCode: 201, message: 'Project created', data });
});

export const updateProject = asyncHandler(async (req, res) => {
  const data = await adminCmsService.updateProject(req.params.id, req.body, req.admin.id, req.ip);
  return sendSuccess(res, { message: 'Project updated', data });
});

export const updateProjectStatus = asyncHandler(async (req, res) => {
  const data = await adminCmsService.updateProjectStatus(
    req.params.id,
    req.body.pipelineStatus,
    req.admin.id,
    req.ip
  );
  return sendSuccess(res, { message: 'Project status updated', data });
});

export const deleteProject = asyncHandler(async (req, res) => {
  await adminCmsService.deleteProject(req.params.id, req.admin.id, req.ip);
  return sendSuccess(res, { message: 'Project deleted' });
});

export const listGallery = asyncHandler(async (_req, res) => {
  const data = await adminCmsService.listGallery();
  return sendSuccess(res, { message: 'Gallery items retrieved', data });
});

export const createGalleryItem = asyncHandler(async (req, res) => {
  const data = await adminCmsService.createGalleryItem(
    req.body,
    req.file,
    req.admin.id,
    req.ip
  );
  return sendSuccess(res, { statusCode: 201, message: 'Gallery item created', data });
});

export const updateGalleryItem = asyncHandler(async (req, res) => {
  const data = await adminCmsService.updateGalleryItem(
    req.params.id,
    req.body,
    req.file,
    req.admin.id,
    req.ip
  );
  return sendSuccess(res, { message: 'Gallery item updated', data });
});

export const deleteGalleryItem = asyncHandler(async (req, res) => {
  await adminCmsService.deleteGalleryItem(req.params.id, req.admin.id, req.ip);
  return sendSuccess(res, { message: 'Gallery item deleted' });
});

export const listPressReleases = asyncHandler(async (req, res) => {
  const { items, meta } = await adminCmsService.listPressReleases(req.query);
  return sendSuccess(res, { message: 'Press releases retrieved', data: items, meta });
});

export const createPressRelease = asyncHandler(async (req, res) => {
  const data = await adminCmsService.createPressRelease(req.body, req.admin.id, req.ip);
  return sendSuccess(res, { statusCode: 201, message: 'Press release created', data });
});

export const updatePressRelease = asyncHandler(async (req, res) => {
  const data = await adminCmsService.updatePressRelease(
    req.params.id,
    req.body,
    req.admin.id,
    req.ip
  );
  return sendSuccess(res, { message: 'Press release updated', data });
});

export const togglePressReleasePublish = asyncHandler(async (req, res) => {
  const data = await adminCmsService.togglePressReleasePublish(
    req.params.id,
    req.body?.isPublished,
    req.admin.id,
    req.ip
  );
  return sendSuccess(res, { message: 'Press release publish status updated', data });
});

export const deletePressRelease = asyncHandler(async (req, res) => {
  await adminCmsService.deletePressRelease(req.params.id, req.admin.id, req.ip);
  return sendSuccess(res, { message: 'Press release deleted' });
});

export const listClientsPartners = asyncHandler(async (_req, res) => {
  const data = await adminCmsService.listClientsPartners();
  return sendSuccess(res, { message: 'Clients and partners retrieved', data });
});

export const createClientPartner = asyncHandler(async (req, res) => {
  const data = await adminCmsService.createClientPartner(req.body, req.admin.id, req.ip);
  return sendSuccess(res, { statusCode: 201, message: 'Client/Partner created', data });
});

export const updateClientPartner = asyncHandler(async (req, res) => {
  const data = await adminCmsService.updateClientPartner(
    req.params.id,
    req.body,
    req.admin.id,
    req.ip
  );
  return sendSuccess(res, { message: 'Client/Partner updated', data });
});

export const deleteClientPartner = asyncHandler(async (req, res) => {
  await adminCmsService.deleteClientPartner(req.params.id, req.admin.id, req.ip);
  return sendSuccess(res, { message: 'Client/Partner deleted' });
});
