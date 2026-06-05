import axios from 'axios';

const BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 120000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('neuralid_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('neuralid_token');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) =>
    api.post('/auth/login', {
      email,
      password,
    }),

  me: () => api.get('/auth/me'),

  logout: () => api.post('/auth/logout'),
};

export const studentsAPI = {
  list: (params = {}) => api.get('/students', { params }),

  get: (id) => api.get(`/students/${id}`),

  create: (data) => api.post('/students', data),

  update: (id, data) => api.put(`/students/${id}`, data),

  delete: (id) => api.delete(`/students/${id}`),
};

export const faceAPI = {
  startRegistration: (studentId) => {
    const form = new FormData();

    form.append('student_id', studentId);

    return api.post('/faces/register/start', form);
  },

  sendFrame: (sessionId, blob) => {
    const form = new FormData();

    form.append('session_id', sessionId);
    form.append('frame', blob, 'frame.jpg');

    return api.post('/faces/register/frame', form);
  },

  finishRegistration: (sessionId) => {
    const form = new FormData();

    form.append('session_id', sessionId);

    return api.post('/faces/register/finish', form);
  },

  cancelRegistration: (sessionId) => {
    const form = new FormData();

    form.append('session_id', sessionId);

    return api.post('/faces/register/cancel', form);
  },

  startSession: () => {
    return api.post('/faces/session/start');
  },

  recognizeFrame: (sessionId, blob) => {
    const form = new FormData();

    form.append('frame', blob, 'frame.jpg');

    return api.post(
      `/faces/session/${sessionId}/recognize`,
      form
    );
  },

  stopSession: (sessionId) => {
    const form = new FormData();

    form.append('session_id', sessionId);

    return api.post('/faces/session/stop', form);
  },
};

export const attendanceAPI = {
  list: (params = {}) =>
    api.get('/attendance', { params }),

  todaySummary: () =>
    api.get('/attendance/today/summary'),

  mark: (data) =>
    api.post('/attendance/mark', data),

  exportCSV: (params = {}) =>
    api.get('/attendance/export/csv', {
      params,
      responseType: 'blob',
    }),
};

export const analyticsAPI = {
  overview: () =>
    api.get('/analytics/overview'),

  weekly: () =>
    api.get('/analytics/weekly'),

  monthly: () =>
    api.get('/analytics/monthly'),

  byDepartment: () =>
    api.get('/analytics/by-department'),

  topStudents: (limit = 10) =>
    api.get('/analytics/top-students', {
      params: { limit },
    }),
};

export default api;