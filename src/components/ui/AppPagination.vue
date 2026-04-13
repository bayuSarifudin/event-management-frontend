<script setup>
  import { computed } from 'vue'

  const props = defineProps({
    currentPage: { type: Number, default: 1 },
    totalCount: { type: Number, default: 0 },
    pageSize: { type: Number, default: 10 },
  })

  const emit = defineEmits(['update:currentPage'])

  const totalPages = computed(() => Math.ceil(props.totalCount / props.pageSize))

  const pages = computed(() => {
    const range = []
    const delta = 2
    const left = props.currentPage - delta
    const right = props.currentPage + delta + 1

    for (let i = 1; i <= totalPages.value; i++) {
      if (i === 1 || i === totalPages.value || (i >= left && i < right)) {
        range.push(i)
      }
    }

    // Tambah ellipsis
    const withEllipsis = []
    let prev = null
    for (const page of range) {
      if (prev !== null && page - prev > 1) {
        withEllipsis.push('...')
      }
      withEllipsis.push(page)
      prev = page
    }
    return withEllipsis
  })

  const goTo = (page) => {
    if (typeof page === 'number' && page >= 1 && page <= totalPages.value) {
      emit('update:currentPage', page)
    }
  }

  const from = computed(() => (props.currentPage - 1) * props.pageSize + 1)
  const to = computed(() => Math.min(props.currentPage * props.pageSize, props.totalCount))
</script>

<template>
  <div v-if="totalPages > 1" class="flex items-center justify-between py-3">
    <!-- Info -->
    <p class="text-sm text-gray-500">
      Showing <span class="font-medium text-gray-700">{{ from }}–{{ to }}</span> of
      <span class="font-medium text-gray-700">{{ totalCount }}</span> results
    </p>

    <!-- Controls -->
    <div class="flex items-center gap-1">
      <!-- Prev -->
      <button
        :disabled="currentPage === 1"
        class="px-2 py-1.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        @click="goTo(currentPage - 1)"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <!-- Pages -->
      <template v-for="page in pages" :key="page">
        <span v-if="page === '...'" class="px-2 py-1.5 text-sm text-gray-400">...</span>
        <button
          v-else
          :class="[
            'min-w-8 px-2 py-1.5 rounded-lg text-sm font-medium transition-colors',
            page === currentPage
              ? 'bg-blue-600 text-white'
              : 'text-gray-600 hover:bg-gray-100',
          ]"
          @click="goTo(page)"
        >
          {{ page }}
        </button>
      </template>

      <!-- Next -->
      <button
        :disabled="currentPage === totalPages"
        class="px-2 py-1.5 rounded-lg text-sm text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        @click="goTo(currentPage + 1)"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  </div>
</template>