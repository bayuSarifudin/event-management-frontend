import { defineStore } from 'pinia'
import { ref } from 'vue'
import { eventsApi } from '@/api/events'

export const useEventsStore = defineStore('events', () => {
  const events = ref([])
  const currentEvent = ref(null)
  const loading = ref(false)
  const meta = ref({ count: 0, next: null, previous: null })

  async function fetchEvents(params = {}) {
    loading.value = true
    try {
      const res = await eventsApi.getAll(params)
      events.value = res.data.data
      meta.value = res.data.meta
    } finally {
      loading.value = false
    }
  }

  async function fetchEventById(id) {
    loading.value = true
    try {
      const res = await eventsApi.getById(id)
      currentEvent.value = res.data.data
      return res.data.data
    } finally {
      loading.value = false
    }
  }

  async function createEvent(data) {
    const res = await eventsApi.create(data)
    return res.data
  }

  async function updateEvent(id, data) {
    const res = await eventsApi.update(id, data)
    return res.data
  }

  async function deleteEvent(id) {
    await eventsApi.delete(id)
    events.value = events.value.filter((e) => e.id !== id)
  }

  async function fetchRegistrations(id) {
    const res = await eventsApi.getRegistrations(id)
    return res.data
  }

  return {
    events,
    currentEvent,
    loading,
    meta,
    fetchEvents,
    fetchEventById,
    createEvent,
    updateEvent,
    deleteEvent,
    fetchRegistrations,
  }
})