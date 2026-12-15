import api from './api.js';

async function unwrap(requestPromise) {
  const response = await requestPromise;
  return {
    data: response.data?.data ?? response.data,
    meta: response.data?.meta,
  };
}

export const publicService = {
  getContentSection: (section) => unwrap(api.get(`/content/${section}`)),

  getAllContent: () => unwrap(api.get('/content')),

  getServices: (params = {}) => unwrap(api.get('/services', { params })),

  getServiceById: (id) => unwrap(api.get(`/services/${id}`)),

  getProjects: (params = {}) => unwrap(api.get('/projects', { params })),

  getProjectById: (id) => unwrap(api.get(`/projects/${id}`)),

  getGallery: (params = {}) => unwrap(api.get('/gallery', { params })),

  getPressReleases: (params = {}) => unwrap(api.get('/press-releases', { params })),

  getPressReleaseById: (id) => unwrap(api.get(`/press-releases/${id}`)),

  getJobs: (params = {}) => unwrap(api.get('/jobs', { params })),

  getJobById: (id) => unwrap(api.get(`/jobs/${id}`)),

  getClientsPartners: (params = {}) => unwrap(api.get('/clients-partners', { params })),

  submitApplication: (formData) =>
    api.post('/applications', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  trackApplicationStatus: (reference) =>
    api.get(`/applications/status/${encodeURIComponent(reference)}`),

  submitEnquiry: (payload) => api.post('/enquiries', payload),
};
