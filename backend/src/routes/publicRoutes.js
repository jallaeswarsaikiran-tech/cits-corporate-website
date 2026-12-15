import { Router } from 'express';
import {
  getAllContent,
  getContentBySection,
  getServices,
  getServiceById,
  getProjects,
  getProjectById,
  getGallery,
  getPressReleases,
  getPressReleaseById,
  getJobs,
  getJobById,
  getClientsPartners,
  submitEnquiry,
} from '../controllers/publicController.js';
import { createEnquiryValidator } from '../validators/enquiryValidator.js';
import validateRequest from '../middleware/validateRequest.js';
import { publicSubmitLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.get('/content', getAllContent);
router.get('/content/:section', getContentBySection);

router.get('/services', getServices);
router.get('/services/:id', getServiceById);

router.get('/projects', getProjects);
router.get('/projects/:id', getProjectById);

router.get('/gallery', getGallery);

router.get('/press-releases', getPressReleases);
router.get('/press-releases/:id', getPressReleaseById);

router.get('/jobs', getJobs);
router.get('/jobs/:id', getJobById);

router.get('/clients-partners', getClientsPartners);

router.post('/enquiries', publicSubmitLimiter, createEnquiryValidator, validateRequest, submitEnquiry);

export default router;
