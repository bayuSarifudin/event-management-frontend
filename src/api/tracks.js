import api from './axios'

export const tracksApi = {
  create: (data) => api.post('/tracks/', data),
  getById: (id) => api.get(`/tracks/${id}/`),
  update: (id, data) => api.put(`/tracks/${id}/`, data),
  patch: (id, data) => api.patch(`/tracks/${id}/`, data),
  delete: (id) => api.delete(`/tracks/${id}/`),
}
