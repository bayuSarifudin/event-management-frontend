import { defineStore } from 'pinia'
import { ref } from 'vue'
import { usersApi } from '@/api/users'

export const useUsersStore = defineStore('users', () => {
  const users = ref([])
  const loading = ref(false)
  const meta = ref({ count: 0, next: null, previous: null })

  async function fetchUsers(params = {}) {
    loading.value = true
    try {
      const res = await usersApi.getAll(params)
      users.value = res.data.data
      meta.value = res.data.meta
    } finally {
      loading.value = false
    }
  }

  async function promoteUser(userId) {
    const res = await usersApi.promote(userId)
    return res.data
  }

  return { users, loading, meta, fetchUsers, promoteUser }
})