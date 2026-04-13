<script setup>
  defineProps({
    variant: {
      type: String,
      default: 'info',
      validator: (v) => ['info', 'success', 'warning', 'danger'].includes(v),
    },
    title: { type: String, default: '' },
    dismissible: { type: Boolean, default: false },
  })

  defineEmits(['dismiss'])

  const icons = {
    info: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
    success: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
    warning:
      'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
    danger:
      'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z',
  }

  const styles = {
    info: 'bg-blue-50 border-blue-200 text-blue-800',
    success: 'bg-green-50 border-green-200 text-green-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    danger: 'bg-red-50 border-red-200 text-red-800',
  }

  const iconStyles = {
    info: 'text-blue-500',
    success: 'text-green-500',
    warning: 'text-amber-500',
    danger: 'text-red-500',
  }
</script>

<template>
  <div :class="['flex gap-3 p-4 rounded-lg border text-sm', styles[variant]]">
    <!-- Icon -->
    <svg
      :class="['w-5 h-5 shrink-0 mt-0.5', iconStyles[variant]]"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="icons[variant]" />
    </svg>

    <!-- Content -->
    <div class="flex-1 min-w-0">
      <p v-if="title" class="font-semibold mb-0.5">{{ title }}</p>
      <div class="leading-relaxed"><slot /></div>
    </div>

    <!-- Dismiss button -->
    <button
      v-if="dismissible"
      class="shrink-0 opacity-60 hover:opacity-100 transition-opacity"
      @click="$emit('dismiss')"
    >
      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path
          fill-rule="evenodd"
          d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
          clip-rule="evenodd"
        />
      </svg>
    </button>
  </div>
</template>