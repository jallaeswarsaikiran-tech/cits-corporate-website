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
import { candidateApplicationValidator } from '../validators/hrValidator.js';
import { submitApplication, trackApplicationStatus } from '../controllers/hrController.js';
import validateRequest from '../middleware/validateRequest.js';
import { publicSubmitLimiter } from '../middleware/rateLimiters.js';
import { candidateUpload, GALLERY_UPLOAD_DIR } from '../config/upload.js';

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

router.post(
  '/applications',
  publicSubmitLimiter,
  candidateUpload.fields([
    { name: 'resume', maxCount: 1 },
    { name: 'additionalDocument', maxCount: 1 },
  ]),
  candidateApplicationValidator,
  submitApplication
);
router.get('/applications/status/:reference', trackApplicationStatus);

router.post('/enquiries', publicSubmitLimiter, createEnquiryValidator, validateRequest, submitEnquiry);

export default router;
