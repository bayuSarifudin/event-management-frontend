import api from './axios'

export const sessionsApi = {
  getAll: () => api.get('/sessions/'),
  getById: (id) => api.get(`/sessions/${id}/`),
  create: (data) => api.post('/sessions/', data),
  update: (id, data) => api.put(`/sessions/${id}/`, data),
  patch: (id, data) => api.patch(`/sessions/${id}/`, data),
  delete: (id) => api.delete(`/sessions/${id}/`),
}