import api from './api.js';

async function unwrap(promise) {
  const res = await promise;
  return res.data?.data ?? res.data;
}

export const adminService = {
  getDashboard: () => unwrap(api.get('/admin/dashboard')),

  // Content
  getContent: () => unwrap(api.get('/admin/content')),
  updateContent: (section, payload) => unwrap(api.put(`/admin/content/${section}`, payload)),

  // Services
  getServices: () => unwrap(api.get('/admin/services')),
  createService: (payload) => unwrap(api.post('/admin/services', payload)),
  updateService: (id, payload) => unwrap(api.put(`/admin/services/${id}`, payload)),
  toggleServicePublish: (id, isPublished) =>
    unwrap(api.patch(`/admin/services/${id}/publish`, { isPublished })),
  deleteService: (id) => unwrap(api.delete(`/admin/services/${id}`)),

  // Projects
  getProjects: () => unwrap(api.get('/admin/projects')),
  createProject: (payload) => unwrap(api.post('/admin/projects', payload)),
  updateProject: (id, payload) => unwrap(api.put(`/admin/projects/${id}`, payload)),
  updateProjectStatus: (id, pipelineStatus) =>
    unwrap(api.patch(`/admin/projects/${id}/status`, { pipelineStatus })),
  deleteProject: (id) => unwrap(api.delete(`/admin/projects/${id}`)),

  // Gallery
  getGallery: () => unwrap(api.get('/admin/gallery')),
  createGalleryItem: (formData) =>
    unwrap(
      api.post('/admin/gallery', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    ),
  updateGalleryItem: (id, formData) =>
    unwrap(
      api.put(`/admin/gallery/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    ),
  deleteGalleryItem: (id) => unwrap(api.delete(`/admin/gallery/${id}`)),

  // Press Releases
  getPressReleases: () => unwrap(api.get('/admin/press-releases')),
  createPressRelease: (payload) => unwrap(api.post('/admin/press-releases', payload)),
  updatePressRelease: (id, payload) => unwrap(api.put(`/admin/press-releases/${id}`, payload)),
  togglePressReleasePublish: (id, isPublished) =>
    unwrap(api.patch(`/admin/press-releases/${id}/publish`, { isPublished })),
  deletePressRelease: (id) => unwrap(api.delete(`/admin/press-releases/${id}`)),

  // Clients & Partners
  getClientsPartners: () => unwrap(api.get('/admin/clients-partners')),
  createClientPartner: (payload) => unwrap(api.post('/admin/clients-partners', payload)),
  updateClientPartner: (id, payload) => unwrap(api.put(`/admin/clients-partners/${id}`, payload)),
  deleteClientPartner: (id) => unwrap(api.delete(`/admin/clients-partners/${id}`)),

  // Admin Users & Roles
  getAdminUsers: () => unwrap(api.get('/admin/users')),
  createAdminUser: (payload) => unwrap(api.post('/admin/users', payload)),
  updateAdminUser: (id, payload) => unwrap(api.patch(`/admin/users/${id}`, payload)),
  getRoles: () => unwrap(api.get('/admin/roles')),
  getPermissions: () => unwrap(api.get('/admin/permissions')),
  updateRolePermissions: (roleId, permissions) =>
    unwrap(api.put(`/admin/roles/${roleId}/permissions`, { permissions })),

  // HR: Jobs & Candidate Applications
  getJobs: () => unwrap(api.get('/admin/jobs')),
  createJob: (payload) => unwrap(api.post('/admin/jobs', payload)),
  updateJob: (id, payload) => unwrap(api.put(`/admin/jobs/${id}`, payload)),
  toggleJobOpen: (id, isOpen) => unwrap(api.patch(`/admin/jobs/${id}/toggle`, { isOpen })),
  deleteJob: (id) => unwrap(api.delete(`/admin/jobs/${id}`)),

  getApplications: (params = {}) => unwrap(api.get('/admin/applications', { params })),
  getApplicationById: (id) => unwrap(api.get(`/admin/applications/${id}`)),
  updateApplicationStatus: (id, payload) =>
    unwrap(api.patch(`/admin/applications/${id}/status`, payload)),
  downloadDocumentBlob: async (docId) => {
    const res = await api.get(`/admin/documents/${docId}/download`, {
      responseType: 'blob',
    });
    return res.data;
  },

  // Enquiries Management
  getEnquiries: (params = {}) => unwrap(api.get('/admin/enquiries', { params })),
  getEnquiryById: (id) => unwrap(api.get(`/admin/enquiries/${id}`)),
  updateEnquiry: (id, payload) => unwrap(api.patch(`/admin/enquiries/${id}`, payload)),
  deleteEnquiry: (id) => unwrap(api.delete(`/admin/enquiries/${id}`)),
};
