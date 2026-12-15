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

router.use(authenticateAdmin);
router.use(verifyCsrf);
router.use(requireRoles('SUPER_ADMIN'));

router.get('/users', listAdmins);
router.post('/users', createAdminValidator, validateRequest, createAdmin);
router.patch('/users/:id', updateAdminValidator, validateRequest, updateAdmin);

router.get('/roles', listRoles);
router.get('/permissions', listPermissions);
router.put('/roles/:id/permissions', updateRolePermissionsValidator, validateRequest, updateRolePermissions);

export default router;
