import api, { setMemoryCsrfToken } from './api.js';

export const authService = {
  async login(credentials) {
    const response = await api.post('/auth/login', credentials);
    const data = response.data?.data;
    if (data?.csrfToken) {
      setMemoryCsrfToken(data.csrfToken);
    }
    return data?.admin;
  },

  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      setMemoryCsrfToken('');
    }
  },

  async getMe() {
    const response = await api.get('/auth/me');
    return response.data?.data?.admin;
  },

  async refresh() {
    const response = await api.post('/auth/refresh');
    const data = response.data?.data;
    if (data?.csrfToken) {
      setMemoryCsrfToken(data.csrfToken);
    }
    return data?.admin;
  },
};
