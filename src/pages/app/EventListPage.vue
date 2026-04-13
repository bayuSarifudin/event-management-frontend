<script setup>
  import { ref, onMounted, watch } from 'vue'
  import { useEventsStore } from '@/stores/events'
  import { useAuthStore } from '@/stores/auth'
  import { useRegistrationsStore } from '@/stores/registrations'
  import { useRouter } from 'vue-router'
  import { useDebounceFn } from '@vueuse/core'

  const eventsStore = useEventsStore()
  const registrationsStore = useRegistrationsStore()
  const { user } = useAuthStore()
  const router = useRouter()

  const search = ref('')
  const currentPage = ref(1)
  const pageSize = 9 // 3 column grid

  const loadEvents = () => {
    eventsStore.fetchEvents({
      page: currentPage.value,
      page_size: pageSize,
      name: search.value || undefined,
    })
  }

  const debouncedSearch = useDebounceFn(() => {
    currentPage.value = 1
    loadEvents()
  }, 400)

  watch(search, debouncedSearch)
  watch(currentPage, loadEvents)

  onMounted(async () => {
    loadEvents()
    await registrationsStore.fetchMyRegistrations()
  })

  const goToDetail = (id) => router.push({ name: 'EventDetail', params: { id } })

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }
</script>

<template>
  <div class="space-y-6">
    <!-- Page header -->
    <div>
      <h1 class="text-2xl font-bold text-gray-900">Upcoming Events</h1>
      <p class="text-gray-500 mt-1 text-sm">Browse and register for events</p>
    </div>

    <!-- Search bar -->
    <div class="max-w-md">
      <AppInput
        v-model="search"
        placeholder="Search events..."
        size="md"
      >
        <template #prefix>
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </template>
      </AppInput>
    </div>

    <!-- Loading skeleton -->
    <div v-if="eventsStore.loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="i in 6"
        :key="i"
        class="bg-white rounded-xl border border-gray-200 p-5 animate-pulse"
      >
        <div class="h-4 bg-gray-200 rounded w-3/4 mb-3" />
        <div class="h-3 bg-gray-100 rounded w-1/2 mb-4" />
        <div class="h-3 bg-gray-100 rounded w-full mb-2" />
        <div class="h-3 bg-gray-100 rounded w-2/3" />
      </div>
    </div>

    <!-- Empty state -->
    <div
      v-else-if="!eventsStore.events.length"
      class="flex flex-col items-center justify-center py-20 text-center"
    >
      <svg
        class="w-14 h-14 text-gray-300 mb-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="1.5"
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
      <p class="text-gray-500 font-medium">No events found</p>
      <p class="text-sm text-gray-400 mt-1">Try adjusting your search</p>
    </div>

    <!-- Event cards grid -->
    <div
      v-else
      class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      <div
        v-for="event in eventsStore.events"
        :key="event.id"
        class="bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col"
        @click="goToDetail(event.id)"
      >
        <!-- Card header color strip -->
        <div class="h-1.5 bg-linear-to-r from-blue-500 to-blue-400 rounded-t-xl" />

        <div class="p-5 flex flex-col flex-1">
          <!-- Title + registered badge -->
          <div class="flex items-start justify-between gap-2 mb-3">
            <h3 class="font-semibold text-gray-900 text-base leading-snug line-clamp-2">
              {{ event.name }}
            </h3>
            <AppBadge
              v-if="registrationsStore.isRegistered(event.id, user?.id)"
              variant="success"
              size="sm"
              class="shrink-0"
            >
              Registered
            </AppBadge>
          </div>

          <!-- Meta info -->
          <div class="space-y-2 text-sm text-gray-500 flex-1">
            <div v-if="event.venue" class="flex items-center gap-2">
              <svg class="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
              </svg>
              <span class="truncate">{{ event.venue }}</span>
            </div>

            <div v-if="event.start_date" class="flex items-center gap-2">
              <svg class="w-4 h-4 text-gray-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span>{{ formatDate(event.start_date) }}</span>
            </div>
          </div>

          <!-- Footer -->
          <div class="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
            <div class="flex items-center gap-1.5 text-sm">
              <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <span
                :class="event.available_seats > 0 ? 'text-green-600 font-medium' : 'text-red-500 font-medium'"
              >
                {{ event.available_seats > 0 ? `${event.available_seats} seats left` : 'Full' }}
              </span>
            </div>

            <span class="text-xs text-blue-600 font-medium hover:underline">
              View details →
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <AppPagination
      v-model:current-page="currentPage"
      :total-count="eventsStore.meta.count"
      :page-size="pageSize"
    />
  </div>
</template>