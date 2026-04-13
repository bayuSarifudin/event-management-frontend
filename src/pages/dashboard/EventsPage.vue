<script setup>
  import { ref, onMounted, watch } from 'vue'
  import { useForm, useField } from 'vee-validate'
  import * as yup from 'yup'
  import { useEventsStore } from '@/stores/events'
  import { useToast } from '@/composables/useToast'
  import { useRouter } from 'vue-router'
  import { useDebounceFn } from '@vueuse/core'
  import { toDatetimeLocal, toISO } from '../../utils/helper'
import dayjs from 'dayjs'

  const eventsStore = useEventsStore()
  const toast = useToast()
  const router = useRouter()

  // state
  const isEdit = ref(false)
  // Filter state
  const search = ref('')
  const currentPage = ref(1)
  const pageSize = 10

  // Modal state
  const showCreateModal = ref(false)
  const showDeleteModal = ref(false)
  const deletingEvent = ref(null)
  const submitting = ref(false)

  // Table columns
  const columns = [
    { key: 'name', label: 'Event Name' },
    { key: 'venue', label: 'Venue' },
    { key: 'capacity', label: 'Capacity', width: '100px' },
    { key: 'available_seats', label: 'Available', width: '100px' },
    { key: 'start_date', label: 'Start Date' },
    { key: 'end_date', label: 'End Date' },
    { key: 'actions', label: '', width: '120px' },
  ]

  // Create form schema
  const schema = yup.object({
    name: yup.string().required('Event name is required'),
    description: yup.string().required('Description is required'),
    venue: yup.string().required('Venue is required'),
    capacity: yup.number().min(1, 'Capacity must be at least 1').required('Capacity is required'),
    start_date: yup.string().required('Start date is required'),
    end_date: yup.string().required('End date is required'),
  })

  const { handleSubmit, isSubmitting, resetForm } = useForm({ validationSchema: schema })
  const { value: id, errorMessage: idError } = useField('id')
  const { value: name, errorMessage: nameError } = useField('name')
  const { value: description, errorMessage: descError } = useField('description')
  const { value: venue, errorMessage: venueError } = useField('venue')
  const { value: capacity, errorMessage: capacityError } = useField('capacity')
  const { value: start_date, errorMessage: startDateError } = useField('start_date')
  const { value: end_date, errorMessage: endDateError } = useField('end_date')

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
  watch(showCreateModal, (val) => {
    if (!val) {
      isEdit.value = false
      resetForm()
    }
  })
  onMounted(loadEvents)

  const onCreateSubmit = handleSubmit(async (values) => {
    submitting.value = true
    try {
      await eventsStore.createEvent({
        ...values,
        start_date: toISO(values.start_date),
        end_date: toISO(values.end_date),
      })
      toast.success('Event created successfully')
      showCreateModal.value = false
      resetForm()
      loadEvents()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create event')
    } finally {
      submitting.value = false
    }
  })
  const onUpdateSubmit = handleSubmit(async (values) => {
    submitting.value = true
    try {
      const { id, ...data } = values
      await eventsStore.updateEvent(id, data)
      toast.success('Event updated successfully')
      showCreateModal.value = false
      isEdit.value = false
      resetForm()
      loadEvents()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create event')
    } finally {
      submitting.value = false
    }
  })

  const confirmDelete = (event) => {
    deletingEvent.value = event
    showDeleteModal.value = true
  }

  const handleDelete = async () => {
    try {
      await eventsStore.deleteEvent(deletingEvent.value.id)
      toast.success('Event deleted')
      showDeleteModal.value = false
    } catch {
      toast.error('Failed to delete event')
    }
  }

  const goToDetail = (id) => router.push({ name: 'DashboardEventDetail', params: { id } })

  const openEdit = (data) => {
    id.value = data?.id
    name.value = data?.name
    description.value = data?.description
    venue.value = data?.venue
    capacity.value = data?.capacity
    start_date.value = toDatetimeLocal(data?.start_date)
    end_date.value = toDatetimeLocal(data?.end_date)
    setTimeout(() => {
      isEdit.value = true
      showCreateModal.value = true
    })
  }
</script>

<template>
  <div class="space-y-5">
    <!-- Page header -->
    <div class="flex items-center justify-between gap-4 flex-wrap">
      <div>
        <h1 class="text-xl font-bold text-gray-900">Events</h1>
        <p class="text-sm text-gray-500 mt-0.5">Manage all your events</p>
      </div>
      <AppButton @click="showCreateModal = true">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 4v16m8-8H4"
          />
        </svg>
        New Event
      </AppButton>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-xl border border-gray-200 p-4">
      <AppInput v-model="search" placeholder="Search events by name..." class="max-w-sm">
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

    <!-- Table -->
    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <AppTable :columns="columns" :rows="eventsStore.events" :loading="eventsStore.loading">
        <template #cell-name="{ row }">
          <div>
            <p class="font-medium text-gray-900">{{ row.name }}</p>
          </div>
        </template>

        <template #cell-capacity="{ value }">
          <span class="text-gray-600">{{ value }}</span>
        </template>

        <template #cell-available_seats="{ value }">
          <AppBadge :variant="value > 0 ? 'success' : 'danger'">
            {{ value }}
          </AppBadge>
        </template>

        <template #cell-start_date="{ value }">
          <span class="text-gray-600">{{ dayjs(value).format('DD MMM YYYY, HH:mm') }}</span>
        </template>
        <template #cell-end_date="{ value }">
          <span class="text-gray-600">{{ dayjs(value).format('DD MMM YYYY, HH:mm') }}</span>
        </template>

        <template #cell-actions="{ row }">
          <div class="flex items-center gap-2">
            <AppButton size="sm" variant="ghost" @click="goToDetail(row.id)">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
            </AppButton>
            <AppButton size="sm" variant="ghost" @click="openEdit(row)">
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
                  d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125"
                />
              </svg>
            </AppButton>
            <AppButton size="sm" variant="ghost" @click="confirmDelete(row)">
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
          </div>
        </template>
      </AppTable>

      <!-- Pagination -->
      <div class="px-4 border-t border-gray-100">
        <AppPagination
          v-model:current-page="currentPage"
          :total-count="eventsStore.meta.count"
          :page-size="pageSize"
        />
      </div>
    </div>
  </div>

  <!-- Create Event Modal -->
  <AppModal v-model="showCreateModal" title="Create New Event" size="lg">
    <form class="space-y-4" @submit.prevent="onCreateSubmit">
      <AppInput
        v-model="name"
        label="Event Name"
        placeholder="e.g. Tech Conference 2026"
        :error="nameError"
        required
      />
      <div>
        <label class="text-sm font-medium text-gray-700"
          >Description <span class="text-red-500">*</span></label
        >
        <textarea
          v-model="description"
          rows="3"
          placeholder="Describe your event..."
          :class="[
            'mt-1 w-full rounded-lg border text-sm px-3 py-2 resize-none',
            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
            descError ? 'border-red-400 bg-red-50' : 'border-gray-300',
          ]"
        />
        <p v-if="descError" class="text-xs text-red-500 mt-1">{{ descError }}</p>
      </div>
      <AppInput
        v-model="venue"
        label="Venue"
        placeholder="e.g. Jakarta Convention Center"
        :error="venueError"
        required
      />
      <AppInput
        v-model="capacity"
        type="number"
        label="Capacity"
        placeholder="100"
        :error="capacityError"
        required
      />
      <div class="grid grid-cols-2 gap-4">
        <AppInput
          v-model="start_date"
          type="datetime-local"
          label="Start Date"
          :error="startDateError"
          required
        />
        <AppInput
          v-model="end_date"
          type="datetime-local"
          label="End Date"
          :error="endDateError"
          required
        />
      </div>
    </form>
    <template #footer>
      <AppButton variant="outline" @click="showCreateModal = false">Cancel</AppButton>
      <AppButton v-if="!isEdit" :loading="isSubmitting || submitting" @click="onCreateSubmit">
        Create Event
      </AppButton>
      <AppButton v-if="isEdit" :loading="isSubmitting || submitting" @click="onUpdateSubmit">
        Update Event
      </AppButton>
    </template>
  </AppModal>

  <!-- Delete Confirm Modal -->
  <AppModal v-model="showDeleteModal" title="Delete Event" size="sm">
    <p class="text-sm text-gray-600">
      Are you sure you want to delete
      <span class="font-semibold text-gray-900">{{ deletingEvent?.name }}</span
      >? This action cannot be undone.
    </p>
    <template #footer>
      <AppButton variant="outline" @click="showDeleteModal = false">Cancel</AppButton>
      <AppButton variant="danger" @click="handleDelete">Delete</AppButton>
    </template>
  </AppModal>
</template>
