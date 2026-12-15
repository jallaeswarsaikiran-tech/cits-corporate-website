import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { adminUserService } from '../services/adminUserService.js';

export const listAdmins = asyncHandler(async (_req, res) => {
  const data = await adminUserService.listAdmins();
  return sendSuccess(res, { message: 'Admin accounts retrieved', data });
});

export const createAdmin = asyncHandler(async (req, res) => {
  const data = await adminUserService.createAdmin(req.body, req.admin.id, req.ip);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Administrator account created',
    data,
  });
});

export const updateAdmin = asyncHandler(async (req, res) => {
  const data = await adminUserService.updateAdmin(req.params.id, req.body, req.admin.id, req.ip);
  return sendSuccess(res, {
    message: 'Administrator account updated',
    data,
  });
});

export const listRoles = asyncHandler(async (_req, res) => {
  const data = await adminUserService.listRoles();
  return sendSuccess(res, { message: 'Roles retrieved', data });
});

export const listPermissions = asyncHandler(async (_req, res) => {
  const data = await adminUserService.listPermissions();
  return sendSuccess(res, { message: 'Permissions retrieved', data });
});

export const updateRolePermissions = asyncHandler(async (req, res) => {
  const data = await adminUserService.updateRolePermissions(
    req.params.id,
    req.body.permissions,
    req.admin.id,
    req.ip
  );
  return sendSuccess(res, { message: 'Role permissions updated', data });
});
