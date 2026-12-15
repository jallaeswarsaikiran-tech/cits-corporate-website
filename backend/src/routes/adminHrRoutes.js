import { Router } from 'express';
import {
  createJob,
  deleteJob,
  downloadCandidateDocument,
  getApplicationById,
  listAdminJobs,
  listApplications,
  toggleJobOpen,
  updateApplicationStatus,
  updateJob,
} from '../controllers/hrController.js';
import { applicationStatusValidator, jobValidator } from '../validators/hrValidator.js';
import validateRequest from '../middleware/validateRequest.js';
import { authenticateAdmin, requireRoles } from '../middleware/authMiddleware.js';
import { verifyCsrf } from '../middleware/csrfMiddleware.js';

const router = Router();
const hrAccess = requireRoles('SUPER_ADMIN', 'HR_MANAGER');

router.get('/jobs', authenticateAdmin, hrAccess, listAdminJobs);
router.post('/jobs', authenticateAdmin, verifyCsrf, hrAccess, jobValidator, validateRequest, createJob);
router.put('/jobs/:id', authenticateAdmin, verifyCsrf, hrAccess, jobValidator, validateRequest, updateJob);
router.patch('/jobs/:id/toggle', authenticateAdmin, verifyCsrf, hrAccess, toggleJobOpen);
router.delete('/jobs/:id', authenticateAdmin, verifyCsrf, hrAccess, deleteJob);

router.get('/applications', authenticateAdmin, hrAccess, listApplications);
router.get('/applications/:id', authenticateAdmin, hrAccess, getApplicationById);
router.patch(
  '/applications/:id/status',
  authenticateAdmin,
  verifyCsrf,
  hrAccess,
  applicationStatusValidator,
  validateRequest,
  updateApplicationStatus
);

router.get('/documents/:id/download', authenticateAdmin, hrAccess, downloadCandidateDocument);

export default router;
