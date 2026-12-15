import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { enquiryAdminService } from '../services/enquiryAdminService.js';

export const listEnquiries = asyncHandler(async (req, res) => {
  const { items, meta } = await enquiryAdminService.listEnquiries(req.query);
  return sendSuccess(res, { message: 'Enquiries retrieved', data: items, meta });
});

export const getEnquiryById = asyncHandler(async (req, res) => {
  const data = await enquiryAdminService.getEnquiryById(req.params.id);
  return sendSuccess(res, { message: 'Enquiry retrieved', data });
});

export const updateEnquiry = asyncHandler(async (req, res) => {
  const data = await enquiryAdminService.updateEnquiry(
    req.params.id,
    req.body,
    req.admin.id,
    req.ip
  );
  return sendSuccess(res, { message: 'Enquiry updated', data });
});

export const deleteEnquiry = asyncHandler(async (req, res) => {
  await enquiryAdminService.deleteEnquiry(req.params.id, req.admin.id, req.ip);
  return sendSuccess(res, { message: 'Enquiry deleted' });
});
