import api from './axios'

export const registrationsApi = {
  getAll: () => api.get('/registrations/'),
  getById: (id) => api.get(`/registrations/${id}/`),
  create: (data) => api.post('/registrations/', data),
  delete: (id) => api.delete(`/registrations/${id}/`),
}