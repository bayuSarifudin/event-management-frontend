import { defineStore } from 'pinia'
import { ref } from 'vue'
import { registrationsApi } from '@/api/registrations'

export const useRegistrationsStore = defineStore('registrations', () => {
  const registrations = ref([])
  const loading = ref(false)

  async function fetchMyRegistrations() {
    loading.value = true
    try {
      const res = await registrationsApi.getAll()
      registrations.value = res.data.data
    } finally {
      loading.value = false
    }
  }

  async function register(eventId) {
    const res = await registrationsApi.create({ event: eventId })
    return res.data
  }

  async function unregister(registrationId) {
    await registrationsApi.delete(registrationId)
    registrations.value = registrations.value.filter((r) => r.id !== registrationId)
  }

  function isRegistered(eventId) {
    return registrations?.value?.some((r) => r.event === eventId)
  }

  function getRegistrationId(eventId) {
    return registrations.value.find((r) => r.event === eventId)?.id || null
  }

  return {
    registrations,
    loading,
    fetchMyRegistrations,
    register,
    unregister,
    isRegistered,
    getRegistrationId,
  }
})