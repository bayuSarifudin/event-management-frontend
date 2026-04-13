<script setup>
  import { ref, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useEventsStore } from '@/stores/events'
  import { useToast } from '@/composables/useToast'

  const route = useRoute()
  const router = useRouter()
  const eventsStore = useEventsStore()
  const toast = useToast()

  const eventId = Number(route.params.id)
  const registrations = ref([])
  const eventName = ref('')
  const loading = ref(true)
  const meta = ref({ count: 0 })

  const columns = [
    { key: 'id', label: '#', width: '60px' },
    { key: 'username', label: 'Username' },
    { key: 'registered_at', label: 'Registered At' },
  ]

  onMounted(async () => {
    try {
      // Load event name
      const event = await eventsStore.fetchEventById(eventId)
      eventName.value = event.name

      // Load registrations
      const res = await eventsStore.fetchRegistrations(eventId)
      registrations.value = res.data.map((r) => ({
        id: r.id,
        username: r.user?.username || '-',
        registered_at: new Date(r.registered_at).toLocaleString('en-GB', {
          day: '2-digit', month: 'short', year: 'numeric',
          hour: '2-digit', minute: '2-digit',
        }),
      }))
      meta.value = res.meta
    } catch {
      toast.error('Failed to load participants')
    } finally {
      loading.value = false
    }
  })
</script>

<template>
  <div class="space-y-5">
    <!-- Back -->
    <button
      class="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
      @click="router.back()"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
      </svg>
      Back to Event
    </button>

    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-xl font-bold text-gray-900">Participants</h1>
        <p class="text-sm text-gray-500 mt-0.5">{{ eventName }}</p>
      </div>
      <AppBadge variant="primary">{{ meta.count }} registered</AppBadge>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <AppTable
        :columns="columns"
        :rows="registrations"
        :loading="loading"
        empty-text="No participants yet"
      />
    </div>
  </div>
</template>