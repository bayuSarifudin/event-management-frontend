<script setup>
  import { ref, computed, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useEventsStore } from '@/stores/events'
  import { useAuthStore } from '@/stores/auth'
  import { useRegistrationsStore } from '@/stores/registrations'
  import { useToast } from '@/composables/useToast'

  const route = useRoute()
  const router = useRouter()
  const eventsStore = useEventsStore()
  const { user } = useAuthStore()
  const registrationsStore = useRegistrationsStore()
  const toast = useToast()

  const eventId = Number(route.params.id)
  const event = ref(null)
  const loading = ref(true)
  const registerLoading = ref(false)

  const showRegisterModal = ref(false)
  const showUnregisterModal = ref(false)

  const isRegistered = computed(() => registrationsStore.isRegistered(eventId, user?.id))
  const isFull = computed(() => event.value?.available_seats === 0)

  onMounted(async () => {
    try {
      event.value = await eventsStore.fetchEventById(eventId)
      await registrationsStore.fetchMyRegistrations()
    } catch {
      toast.error('Failed to load event')
    } finally {
      loading.value = false
    }
  })

  const handleRegister = async () => {
    registerLoading.value = true
    try {
      await registrationsStore.register(eventId)
      await registrationsStore.fetchMyRegistrations()
      // Refresh event to update available seats
      event.value = await eventsStore.fetchEventById(eventId)
      toast.success('Successfully registered for this event!')
      showRegisterModal.value = false
    } catch (err) {
      const msg = err.response?.data?.message?.non_field_errors[0] || 'Failed to register'
      toast.error(msg)
    } finally {
      registerLoading.value = false
    }
  }

  const handleUnregister = async () => {
    registerLoading.value = true
    try {
      const regId = registrationsStore.getRegistrationId(eventId)
      await registrationsStore.unregister(regId)
      event.value = await eventsStore.fetchEventById(eventId)
      toast.success('Successfully unregistered from this event')
      showUnregisterModal.value = false
    } catch {
      toast.error('Failed to unregister')
    } finally {
      registerLoading.value = false
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const formatTime = (dateStr) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }
</script>

<template>
  <div class="space-y-6">
    <!-- Back button -->
    <button
      class="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
      @click="router.back()"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
      </svg>
      Back to Events
    </button>

    <!-- Loading -->
    <div v-if="loading" class="flex justify-center py-20">
      <svg class="animate-spin h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
    </div>

    <template v-else-if="event">
      <!-- Hero card -->
      <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div class="h-2 bg-linear-to-r from-blue-600 to-blue-400" />
        <div class="p-6">
          <div class="flex items-start justify-between gap-4 flex-wrap">
            <div class="flex-1">
              <div class="flex items-center gap-3 flex-wrap mb-2">
                <h1 class="text-2xl font-bold text-gray-900">{{ event.name }}</h1>
                <AppBadge v-if="isRegistered" variant="success">✓ Registered</AppBadge>
                <AppBadge v-else-if="isFull" variant="danger">Full</AppBadge>
              </div>
              <p v-if="event.description" class="text-gray-500 text-sm leading-relaxed">
                {{ event.description }}
              </p>
            </div>

            <!-- Register / Unregister button -->
            <div class="shrink-0">
              <AppButton
                v-if="!isRegistered"
                :disabled="isFull"
                :loading="registerLoading"
                size="lg"
                @click="showRegisterModal = true"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                {{ isFull ? 'Event Full' : 'Register' }}
              </AppButton>
              <AppButton
                v-else
                variant="outline"
                size="lg"
                @click="showUnregisterModal = true"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M13 7a4 4 0 11-8 0 4 4 0 018 0zM9 14a6 6 0 00-6 6v1h12v-1a6 6 0 00-6-6zM21 12h-6" />
                </svg>
                Unregister
              </AppButton>
            </div>
          </div>

          <!-- Event meta -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-gray-100">
            <div>
              <p class="text-xs text-gray-400 uppercase tracking-wide font-medium mb-1">Venue</p>
              <p class="text-sm font-medium text-gray-800">{{ event.venue || '-' }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-400 uppercase tracking-wide font-medium mb-1">Start</p>
              <p class="text-sm font-medium text-gray-800">{{ formatDate(event.start_date) }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-400 uppercase tracking-wide font-medium mb-1">End</p>
              <p class="text-sm font-medium text-gray-800">{{ formatDate(event.end_date) }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-400 uppercase tracking-wide font-medium mb-1">Seats</p>
              <p class="text-sm font-medium" :class="event.available_seats > 0 ? 'text-green-600' : 'text-red-500'">
                {{ event.available_seats }} / {{ event.capacity }} available
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Tracks & Sessions -->
      <div>
        <h2 class="text-lg font-semibold text-gray-900 mb-4">
          Program Schedule
          <span class="text-sm font-normal text-gray-400 ml-2">
            {{ event.tracks?.length || 0 }} tracks
          </span>
        </h2>

        <!-- No tracks -->
        <div
          v-if="!event.tracks?.length"
          class="bg-white rounded-xl border border-gray-200 p-12 text-center"
        >
          <svg class="w-10 h-10 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p class="text-sm text-gray-400">No schedule available yet</p>
        </div>

        <!-- Tracks list -->
        <div v-else class="space-y-4">
          <div
            v-for="track in event.tracks"
            :key="track.id"
            class="bg-white rounded-xl border border-gray-200 overflow-hidden"
          >
            <!-- Track title -->
            <div class="px-5 py-3.5 bg-gray-50 border-b border-gray-100 flex items-center gap-2">
              <div class="w-2 h-2 bg-blue-500 rounded-full" />
              <h3 class="font-semibold text-gray-800">{{ track.name }}</h3>
              <AppBadge variant="default" size="sm">
                {{ track.sessions?.length || 0 }} sessions
              </AppBadge>
            </div>

            <!-- Sessions -->
            <div class="divide-y divide-gray-50">
              <div
                v-if="!track.sessions?.length"
                class="px-5 py-4 text-sm text-gray-400 text-center"
              >
                No sessions scheduled
              </div>
              <div
                v-for="session in track.sessions"
                :key="session.id"
                class="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 transition-colors"
              >
                <!-- Time badge -->
                <div
                  v-if="session.start_time"
                  class="shrink-0 text-center bg-blue-50 rounded-lg px-3 py-2 min-w-16"
                >
                  <p class="text-xs text-blue-500 font-medium">{{ formatTime(session.start_time) }}</p>
                  <p v-if="session.end_time" class="text-xs text-blue-400">
                    {{ formatTime(session.end_time) }}
                  </p>
                </div>

                <!-- Session info -->
                <div>
                  <p class="text-sm font-medium text-gray-800">{{ session.title }}</p>
                  <p
                    v-if="session.start_time && session.end_time"
                    class="text-xs text-gray-400 mt-0.5"
                  >
                    {{ formatDate(session.start_time) }} – {{ formatTime(session.end_time) }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>

  <!-- Register Modal -->
  <AppModal v-model="showRegisterModal" title="Confirm Registration" size="sm">
    <div class="space-y-3">
      <p class="text-sm text-gray-600">
        You are about to register for:
      </p>
      <div class="bg-blue-50 rounded-lg px-4 py-3">
        <p class="font-semibold text-gray-900">{{ event?.name }}</p>
        <p class="text-xs text-gray-500 mt-1">{{ event?.venue }}</p>
      </div>
      <p class="text-xs text-gray-400">
        {{ event?.available_seats }} seat(s) remaining out of {{ event?.capacity }}
      </p>
    </div>
    <template #footer>
      <AppButton variant="outline" @click="showRegisterModal = false">Cancel</AppButton>
      <AppButton :loading="registerLoading" @click="handleRegister">
        Confirm Registration
      </AppButton>
    </template>
  </AppModal>

  <!-- Unregister Modal -->
  <AppModal v-model="showUnregisterModal" title="Cancel Registration" size="sm">
    <p class="text-sm text-gray-600">
      Are you sure you want to unregister from
      <span class="font-semibold text-gray-900">{{ event?.name }}</span>?
    </p>
    <template #footer>
      <AppButton variant="outline" @click="showUnregisterModal = false">Cancel</AppButton>
      <AppButton variant="danger" :loading="registerLoading" @click="handleUnregister">
        Unregister
      </AppButton>
    </template>
  </AppModal>
</template>