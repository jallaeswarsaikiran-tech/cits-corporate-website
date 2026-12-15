import api from '../services/api.js';
import { PHASE2_PREVIEW } from '../utils/phase2PreviewData.js';

/**
 * Calls real backend REST endpoints first; only falls back to PHASE2_PREVIEW
 * if the Phase 3 backend route is not yet implemented (HTTP 404 or connection refused).
 */
async function fetchWithPhase2Fallback(requestFn, fallbackData) {
  try {
    const response = await requestFn();
    return { data: response.data?.data ?? response.data, isPreview: false };
  } catch (error) {
    const status = error?.response?.status;
    if (!error?.response || status === 404) {
      return { data: fallbackData, isPreview: true };
    }
    throw error;
  }
}

export const publicService = {
  getContentSection: (section) =>
    fetchWithPhase2Fallback(
      () => api.get(`/content/${section}`),
      PHASE2_PREVIEW.content[section] || null
    ),

  getAllContent: () =>
    fetchWithPhase2Fallback(() => api.get('/content'), PHASE2_PREVIEW.content),

  getServices: () =>
    fetchWithPhase2Fallback(() => api.get('/services'), PHASE2_PREVIEW.services),

  getProjects: (params = {}) =>
    fetchWithPhase2Fallback(() => api.get('/projects', { params }), PHASE2_PREVIEW.projects),

  getGallery: (params = {}) =>
    fetchWithPhase2Fallback(() => api.get('/gallery', { params }), PHASE2_PREVIEW.gallery),

  getPressReleases: () =>
    fetchWithPhase2Fallback(() => api.get('/press-releases'), PHASE2_PREVIEW.pressReleases),

  getPressReleaseById: (id) =>
    fetchWithPhase2Fallback(
      () => api.get(`/press-releases/${id}`),
      PHASE2_PREVIEW.pressReleases.find((item) => String(item.id) === String(id)) || null
    ),

  getJobs: () =>
    fetchWithPhase2Fallback(() => api.get('/jobs'), PHASE2_PREVIEW.jobs),

  getClientsPartners: () =>
    fetchWithPhase2Fallback(
      () => api.get('/clients-partners'),
      PHASE2_PREVIEW.clientsPartners
    ),

  submitApplication: (formData) =>
    api.post('/applications', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  trackApplicationStatus: (reference) =>
    api.get(`/applications/status/${encodeURIComponent(reference)}`),

  submitEnquiry: (payload) => api.post('/enquiries', payload),
};
