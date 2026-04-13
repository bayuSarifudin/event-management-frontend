<script setup>
  defineProps({
    variant: {
      type: String,
      default: 'primary',
      validator: (v) => ['primary', 'secondary', 'danger', 'ghost', 'outline'].includes(v),
    },
    size: {
      type: String,
      default: 'md',
      validator: (v) => ['sm', 'md', 'lg'].includes(v),
    },
    loading: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    type: { type: String, default: 'button' },
    block: { type: Boolean, default: false },
  })
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :class="[
      'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
      // Sizes
      size === 'sm' && 'px-3 py-1.5 text-sm gap-1.5',
      size === 'md' && 'px-4 py-2 text-sm gap-2',
      size === 'lg' && 'px-5 py-2.5 text-base gap-2',
      // Variants
      variant === 'primary' &&
        'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
      variant === 'secondary' &&
        'bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-gray-400',
      variant === 'danger' &&
        'bg-red-500 text-white hover:bg-red-600 focus:ring-red-400',
      variant === 'ghost' &&
        'bg-transparent text-gray-600 hover:bg-gray-100 focus:ring-gray-400',
      variant === 'outline' &&
        'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:ring-gray-400',
      // Block
      block && 'w-full',
    ]"
  >
    <!-- Spinner saat loading -->
    <svg
      v-if="loading"
      class="animate-spin h-4 w-4"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
      <path
        class="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
    <slot />
  </button>
</template>