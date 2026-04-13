import api from './axios'

export const eventsApi = {
  getAll: (params) => api.get('/events/', { params }),
  getById: (id) => api.get(`/events/${id}/`),
  create: (data) => api.post('/events/', data),
  update: (id, data) => api.put(`/events/${id}/`, data),
  patch: (id, data) => api.patch(`/events/${id}/`, data),
  delete: (id) => api.delete(`/events/${id}/`),
  getMyEvents: () => api.get('/events/my-events/'),
  getMyEventDetail: (id) => api.get(`/events/${id}/my-event-detail/`),
  getRegistrations: (id) => api.get(`/events/${id}/registrations/`),
}