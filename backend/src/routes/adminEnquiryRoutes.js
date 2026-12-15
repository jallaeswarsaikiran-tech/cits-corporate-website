import { Router } from 'express';
import {
  deleteEnquiry,
  getEnquiryById,
  listEnquiries,
  updateEnquiry,
} from '../controllers/enquiryAdminController.js';
import { updateEnquiryValidator } from '../validators/enquiryAdminValidator.js';
import validateRequest from '../middleware/validateRequest.js';
import { authenticateAdmin, requireRoles } from '../middleware/authMiddleware.js';
import { verifyCsrf } from '../middleware/csrfMiddleware.js';

const router = Router();
const enquiryAccess = requireRoles('SUPER_ADMIN', 'ENQUIRY_MANAGER');

router.get('/enquiries', authenticateAdmin, enquiryAccess, listEnquiries);
router.get('/enquiries/:id', authenticateAdmin, enquiryAccess, getEnquiryById);
router.patch(
  '/enquiries/:id',
  authenticateAdmin,
  verifyCsrf,
  enquiryAccess,
  updateEnquiryValidator,
  validateRequest,
  updateEnquiry
);
router.delete('/enquiries/:id', authenticateAdmin, verifyCsrf, enquiryAccess, deleteEnquiry);

export default router;
