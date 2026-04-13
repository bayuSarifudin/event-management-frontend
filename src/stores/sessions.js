import { defineStore } from 'pinia'
import { ref } from 'vue'
import { sessionsApi } from '@/api/sessions'

export const useSessionsStore = defineStore('sessions', () => {
  const loading = ref(false)

  async function createSession(data) {
    loading.value = true
    try {
      const res = await sessionsApi.create(data)
      return res.data
    } finally {
      loading.value = false
    }
  }

  async function updateSession(id, data) {
    loading.value = true
    try {
      const res = await sessionsApi.update(id, data)
      return res.data
    } finally {
      loading.value = false
    }
  }

  async function deleteSession(id) {
    loading.value = true
    try {
      await sessionsApi.delete(id)
    } finally {
      loading.value = false
    }
  }

  return { loading, createSession, updateSession, deleteSession }
})