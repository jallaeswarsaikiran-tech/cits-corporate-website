import { Router } from 'express';
import path from 'node:path';
import fs from 'node:fs';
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
import { GALLERY_UPLOAD_DIR } from '../config/upload.js';

const router = Router();

router.get('/content', getAllContent);
router.get('/content/:section', getContentBySection);

router.get('/services', getServices);
router.get('/services/:id', getServiceById);

router.get('/projects', getProjects);
router.get('/projects/:id', getProjectById);

router.get('/gallery', getGallery);
router.get('/media/gallery/:filename', (req, res) => {
  const safeName = path.basename(req.params.filename || '');
  const fullPath = path.join(GALLERY_UPLOAD_DIR, safeName);
  if (!safeName || !fs.existsSync(fullPath)) {
    return res.status(404).json({ success: false, message: 'Media file not found' });
  }
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.sendFile(fullPath);
});

router.get('/press-releases', getPressReleases);
router.get('/press-releases/:id', getPressReleaseById);

router.get('/jobs', getJobs);
router.get('/jobs/:id', getJobById);

router.get('/clients-partners', getClientsPartners);

router.post('/enquiries', publicSubmitLimiter, createEnquiryValidator, validateRequest, submitEnquiry);

export default router;
