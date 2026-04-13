import { defineStore } from 'pinia'
import { ref } from 'vue'
import { tracksApi } from '@/api/tracks'

export const useTracksStore = defineStore('tracks', () => {
  const loading = ref(false)

  async function createTrack(data) {
    loading.value = true
    try {
      const res = await tracksApi.create(data)
      return res.data
    } finally {
      loading.value = false
    }
  }

  async function updateTrack(id, data) {
    loading.value = true
    try {
      const res = await tracksApi.update(id, data)
      return res.data
    } finally {
      loading.value = false
    }
  }

  async function deleteTrack(id) {
    loading.value = true
    try {
      await tracksApi.delete(id)
    } finally {
      loading.value = false
    }
  }

  return { loading, createTrack, updateTrack, deleteTrack }
})