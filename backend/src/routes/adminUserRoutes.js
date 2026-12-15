import { Router } from 'express';
import {
  createAdmin,
  listAdmins,
  listPermissions,
  listRoles,
  updateAdmin,
  updateRolePermissions,
} from '../controllers/adminUserController.js';
import {
  createAdminValidator,
  updateAdminValidator,
  updateRolePermissionsValidator,
} from '../validators/adminUserValidator.js';
import validateRequest from '../middleware/validateRequest.js';
import { authenticateAdmin, requireRoles } from '../middleware/authMiddleware.js';
import { verifyCsrf } from '../middleware/csrfMiddleware.js';

const router = Router();
const superAdminOnly = requireRoles('SUPER_ADMIN');

router.get('/users', authenticateAdmin, superAdminOnly, listAdmins);
router.post('/users', authenticateAdmin, verifyCsrf, superAdminOnly, createAdminValidator, validateRequest, createAdmin);
router.patch('/users/:id', authenticateAdmin, verifyCsrf, superAdminOnly, updateAdminValidator, validateRequest, updateAdmin);

router.get('/roles', authenticateAdmin, superAdminOnly, listRoles);
router.get('/permissions', authenticateAdmin, superAdminOnly, listPermissions);
router.put(
  '/roles/:id/permissions',
  authenticateAdmin,
  verifyCsrf,
  superAdminOnly,
  updateRolePermissionsValidator,
  validateRequest,
  updateRolePermissions
);

export default router;
