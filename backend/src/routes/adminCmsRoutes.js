import { Router } from 'express';
import {
  createClientPartner,
  createGalleryItem,
  createPressRelease,
  createProject,
  createService,
  deleteClientPartner,
  deleteGalleryItem,
  deletePressRelease,
  deleteProject,
  deleteService,
  getDashboardStats,
  listClientsPartners,
  listContent,
  listGallery,
  listPressReleases,
  listProjects,
  listServices,
  togglePressReleasePublish,
  toggleServicePublish,
  updateClientPartner,
  updateContentSection,
  updateGalleryItem,
  updatePressRelease,
  updateProject,
  updateProjectStatus,
  updateService,
} from '../controllers/adminCmsController.js';
import {
  clientPartnerValidator,
  galleryValidator,
  pressReleaseValidator,
  projectStatusValidator,
  projectValidator,
  serviceValidator,
  updateContentValidator,
} from '../validators/adminCmsValidator.js';
import validateRequest from '../middleware/validateRequest.js';
import { authenticateAdmin, requireRoles } from '../middleware/authMiddleware.js';
import { verifyCsrf } from '../middleware/csrfMiddleware.js';
import { galleryUpload } from '../config/upload.js';

const router = Router();

router.use(authenticateAdmin);
router.use(verifyCsrf);

// Overview available to all authenticated admin roles
router.get('/dashboard', getDashboardStats);

// CMS modules restricted to SUPER_ADMIN & CONTENT_MANAGER
const cmsAccess = requireRoles('SUPER_ADMIN', 'CONTENT_MANAGER');

router.get('/content', cmsAccess, listContent);
router.put('/content/:section', cmsAccess, updateContentValidator, validateRequest, updateContentSection);

router.get('/services', cmsAccess, listServices);
router.post('/services', cmsAccess, serviceValidator, validateRequest, createService);
router.put('/services/:id', cmsAccess, serviceValidator, validateRequest, updateService);
router.patch('/services/:id/publish', cmsAccess, toggleServicePublish);
router.delete('/services/:id', cmsAccess, deleteService);

router.get('/projects', cmsAccess, listProjects);
router.post('/projects', cmsAccess, projectValidator, validateRequest, createProject);
router.put('/projects/:id', cmsAccess, projectValidator, validateRequest, updateProject);
router.patch('/projects/:id/status', cmsAccess, projectStatusValidator, validateRequest, updateProjectStatus);
router.delete('/projects/:id', cmsAccess, deleteProject);

router.get('/gallery', cmsAccess, listGallery);
router.post('/gallery', cmsAccess, galleryUpload.single('image'), galleryValidator, validateRequest, createGalleryItem);
router.put('/gallery/:id', cmsAccess, galleryUpload.single('image'), galleryValidator, validateRequest, updateGalleryItem);
router.delete('/gallery/:id', cmsAccess, deleteGalleryItem);

router.get('/press-releases', cmsAccess, listPressReleases);
router.post('/press-releases', cmsAccess, pressReleaseValidator, validateRequest, createPressRelease);
router.put('/press-releases/:id', cmsAccess, pressReleaseValidator, validateRequest, updatePressRelease);
router.patch('/press-releases/:id/publish', cmsAccess, togglePressReleasePublish);
router.delete('/press-releases/:id', cmsAccess, deletePressRelease);

router.get('/clients-partners', cmsAccess, listClientsPartners);
router.post('/clients-partners', cmsAccess, clientPartnerValidator, validateRequest, createClientPartner);
router.put('/clients-partners/:id', cmsAccess, clientPartnerValidator, validateRequest, updateClientPartner);
router.delete('/clients-partners/:id', cmsAccess, deleteClientPartner);

export default router;
