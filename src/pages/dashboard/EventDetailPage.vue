<script setup>
  import { ref, onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useEventsStore } from '@/stores/events'
  import { useTracksStore } from '@/stores/tracks'
  import { useSessionsStore } from '@/stores/sessions'
  import { useToast } from '@/composables/useToast'
  import { toDatetimeLocal, toISO } from '../../utils/helper'
  import dayjs from 'dayjs'

  const route = useRoute()
  const router = useRouter()
  const eventsStore = useEventsStore()
  const tracksStore = useTracksStore()
  const sessionsStore = useSessionsStore()
  const toast = useToast()

  const eventId = Number(route.params.id)
  const event = ref(null)
  const loading = ref(true)

  // Track modal
  const showTrackModal = ref(false)
  const editingTrack = ref(null)
  const trackName = ref('')
  const trackSubmitting = ref(false)

  // Session modal
  const showSessionModal = ref(false)
  const editingSession = ref(null)
  const sessionForTrack = ref(null)
  const sessionTitle = ref('')
  const sessionDescription = ref('')
  const sessionSpeakerName = ref('')
  const sessionStart = ref('')
  const sessionEnd = ref('')
  const sessionSubmitting = ref(false)

  // Delete modals
  const showDeleteTrack = ref(false)
  const deletingTrack = ref(null)
  const showDeleteSession = ref(false)
  const deletingSession = ref(null)

  const loadEvent = async () => {
    loading.value = true
    try {
      event.value = await eventsStore.fetchEventById(eventId)
    } catch {
      toast.error('Failed to load event')
    } finally {
      loading.value = false
    }
  }

  onMounted(loadEvent)

  // --- Track actions ---
  const openCreateTrack = () => {
    editingTrack.value = null
    trackName.value = ''
    showTrackModal.value = true
  }

  const openEditTrack = (track) => {
    editingTrack.value = track
    trackName.value = track.name
    showTrackModal.value = true
  }

  const submitTrack = async () => {
    if (!trackName.value.trim()) return
    trackSubmitting.value = true
    try {
      if (editingTrack.value) {
        await tracksStore.updateTrack(editingTrack.value.id, {
          name: trackName.value,
          event: eventId,
        })
        toast.success('Track updated')
      } else {
        await tracksStore.createTrack({ name: trackName.value, event: eventId })
        toast.success('Track created')
      }
      showTrackModal.value = false
      await loadEvent()
    } catch {
      toast.error('Failed to save track')
    } finally {
      trackSubmitting.value = false
    }
  }

  const confirmDeleteTrack = (track) => {
    deletingTrack.value = track
    showDeleteTrack.value = true
  }

  const handleDeleteTrack = async () => {
    try {
      await tracksStore.deleteTrack(deletingTrack.value.id)
      toast.success('Track deleted')
      showDeleteTrack.value = false
      await loadEvent()
    } catch {
      toast.error('Failed to delete track')
    }
  }

  // --- Session actions ---
  const openCreateSession = (track) => {
    editingSession.value = null
    sessionForTrack.value = track
    sessionTitle.value = ''
    sessionDescription.value = ''
    sessionSpeakerName.value = ''
    sessionStart.value = ''
    sessionEnd.value = ''
    showSessionModal.value = true
  }

  const openEditSession = (session, track) => {
    editingSession.value = session
    sessionForTrack.value = track
    sessionTitle.value = session.title
    sessionDescription.value = session.description
    sessionSpeakerName.value = session.speaker_name
    sessionStart.value = toDatetimeLocal(session.start_time) || ''
    sessionEnd.value = toDatetimeLocal(session.end_time) || ''
    showSessionModal.value = true
  }

  const submitSession = async () => {
    if (!sessionTitle.value.trim()) return
    sessionSubmitting.value = true
    try {
      const payload = {
        title: sessionTitle.value,
        track: sessionForTrack.value.id,
        description: sessionDescription.value,
        speaker_name: sessionSpeakerName.value,
        start_time: sessionStart.value ? toISO(sessionStart.value) : undefined,
        end_time: sessionEnd.value ? toISO(sessionEnd.value) : undefined,
      }

      if (editingSession.value) {
        await sessionsStore.updateSession(editingSession.value.id, payload)
        toast.success('Session updated')
      } else {
        await sessionsStore.createSession(payload)
        toast.success('Session created')
      }
      showSessionModal.value = false
      await loadEvent()
    } catch (e) {
      toast.error('Failed to save session')
    } finally {
      sessionSubmitting.value = false
    }
  }

  const confirmDeleteSession = (session) => {
    deletingSession.value = session
    showDeleteSession.value = true
  }

  const handleDeleteSession = async () => {
    try {
      await sessionsStore.deleteSession(deletingSession.value.id)
      toast.success('Session deleted')
      showDeleteSession.value = false
      await loadEvent()
    } catch {
      toast.error('Failed to delete session')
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
      Back to Events
    </button>

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center py-20">
      <svg class="animate-spin h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path
          class="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
        />
      </svg>
    </div>

    <template v-else-if="event">
      <!-- Event info card -->
      <div class="bg-white rounded-xl border border-gray-200 p-6">
        <div class="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 class="text-xl font-bold text-gray-900">{{ event.name }}</h1>
            <p class="text-sm text-gray-500 mt-1">{{ event.description }}</p>
            <div class="flex items-center gap-4 mt-3 text-sm text-gray-600">
              <span class="flex items-center gap-1.5">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                </svg>
                {{ event.venue || '-' }}
              </span>
              <span class="flex items-center gap-1.5">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                {{ event.available_seats }} / {{ event.capacity }} seats
              </span>
              <span class="flex items-center gap-1.5">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke-width="1.5"
                  stroke="currentColor"
                  class="size-6"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                  />
                </svg>

                {{ dayjs(event.start_date).format('DD MMM YYYY, HH:mm') }} -
                {{ dayjs(event.end_date).format('DD MMM YYYY, HH:mm') }}
              </span>
            </div>
          </div>
          <AppButton
            variant="outline"
            size="sm"
            @click="router.push({ name: 'DashboardEventParticipants', params: { id: eventId } })"
          >
            View Participants
          </AppButton>
        </div>
      </div>

      <!-- Tracks section -->
      <div class="flex items-center justify-between">
        <h2 class="text-base font-semibold text-gray-900">Tracks</h2>
        <AppButton size="sm" @click="openCreateTrack">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 4v16m8-8H4"
            />
          </svg>
          Add Track
        </AppButton>
      </div>

      <!-- Empty tracks -->
      <div
        v-if="!event.tracks?.length"
        class="bg-white rounded-xl border border-gray-200 p-12 text-center"
      >
        <svg
          class="w-10 h-10 text-gray-300 mx-auto mb-3"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.5"
            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
          />
        </svg>
        <p class="text-sm text-gray-400">No tracks yet. Add your first track.</p>
      </div>

      <!-- Track list -->
      <div v-else class="space-y-4">
        <div
          v-for="track in event.tracks"
          :key="track.id"
          class="bg-white rounded-xl border border-gray-200 overflow-hidden"
        >
          <!-- Track header -->
          <div
            class="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 bg-gray-50"
          >
            <div class="flex items-center gap-2">
              <div class="w-2 h-2 bg-blue-500 rounded-full"></div>
              <h3 class="font-semibold text-gray-800 text-sm">{{ track.name }}</h3>
              <AppBadge variant="default" size="sm"
                >{{ track.sessions?.length || 0 }} sessions</AppBadge
              >
            </div>
            <div class="flex items-center gap-2">
              <AppButton size="sm" variant="ghost" @click="openEditTrack(track)">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              </AppButton>
              <AppButton size="sm" variant="ghost" @click="confirmDeleteTrack(track)">
                <svg
                  class="w-4 h-4 text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </AppButton>
              <AppButton size="sm" @click="openCreateSession(track)">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Add Session
              </AppButton>
            </div>
          </div>

          <!-- Sessions -->
          <div class="divide-y divide-gray-50">
            <div v-if="!track.sessions?.length" class="px-5 py-4 text-sm text-gray-400 text-center">
              No sessions in this track yet.
            </div>
            <div
              v-for="session in track.sessions"
              :key="session.id"
              class="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors"
            >
              <div>
                <p class="text-sm font-medium text-gray-800">{{ session.title }}</p>
                <p class="text-xs text-gray-400 mt-0.5">
                  {{ formatDate(session.start_time) }} – {{ formatDate(session.end_time) }}
                </p>
              </div>
              <div class="flex items-center gap-1">
                <AppButton size="sm" variant="ghost" @click="openEditSession(session, track)">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                </AppButton>
                <AppButton size="sm" variant="ghost" @click="confirmDeleteSession(session)">
                  <svg
                    class="w-3.5 h-3.5 text-red-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </AppButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>

  <!-- Track Modal -->
  <AppModal v-model="showTrackModal" :title="editingTrack ? 'Edit Track' : 'Add Track'" size="sm">
    <AppInput
      v-model="trackName"
      label="Track Name"
      placeholder="e.g. Frontend, Backend"
      required
    />
    <template #footer>
      <AppButton variant="outline" @click="showTrackModal = false">Cancel</AppButton>
      <AppButton :loading="trackSubmitting" @click="submitTrack">
        {{ editingTrack ? 'Update' : 'Create' }}
      </AppButton>
    </template>
  </AppModal>

  <!-- Session Modal -->
  <AppModal
    v-model="showSessionModal"
    :title="editingSession ? 'Edit Session' : 'Add Session'"
    size="md"
  >
    <div class="space-y-4">
      <AppInput
        v-model="sessionTitle"
        label="Session Title"
        placeholder="e.g. React Deep Dive"
        required
      />
      <AppInput
        v-model="sessionSpeakerName"
        label="Speaker name"
        placeholder="e.g. John Doe"
        required
      />
      <div>
        <label class="text-sm font-medium text-gray-700"
          >Description <span class="text-red-500">*</span></label
        >
        <textarea
          v-model="sessionDescription"
          rows="3"
          placeholder="Describe your session..."
          :class="[
            'mt-1 w-full rounded-lg border text-sm px-3 py-2 resize-none',
            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
            'border-gray-300',
          ]"
        />
      </div>
      <div class="grid grid-cols-2 gap-4">
        <AppInput v-model="sessionStart" type="datetime-local" label="Start Time" />
        <AppInput v-model="sessionEnd" type="datetime-local" label="End Time" />
      </div>
    </div>
    <template #footer>
      <AppButton variant="outline" @click="showSessionModal = false">Cancel</AppButton>
      <AppButton :loading="sessionSubmitting" @click="submitSession">
        {{ editingSession ? 'Update' : 'Create' }}
      </AppButton>
    </template>
  </AppModal>

  <!-- Delete Track Confirm -->
  <AppModal v-model="showDeleteTrack" title="Delete Track" size="sm">
    <p class="text-sm text-gray-600">
      Delete track <span class="font-semibold">{{ deletingTrack?.name }}</span
      >? All sessions inside will also be removed.
    </p>
    <template #footer>
      <AppButton variant="outline" @click="showDeleteTrack = false">Cancel</AppButton>
      <AppButton variant="danger" @click="handleDeleteTrack">Delete</AppButton>
    </template>
  </AppModal>

  <!-- Delete Session Confirm -->
  <AppModal v-model="showDeleteSession" title="Delete Session" size="sm">
    <p class="text-sm text-gray-600">
      Delete session <span class="font-semibold">{{ deletingSession?.title }}</span
      >?
    </p>
    <template #footer>
      <AppButton variant="outline" @click="showDeleteSession = false">Cancel</AppButton>
      <AppButton variant="danger" @click="handleDeleteSession">Delete</AppButton>
    </template>
  </AppModal>
</template>
