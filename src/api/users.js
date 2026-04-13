import api from './axios'

export const usersApi = {
  getAll: (params) => api.get('/users/', { params }),
  promote: (userId) => api.post('/users/promote/', { user_id: userId }),
}