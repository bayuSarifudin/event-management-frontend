<script setup>
  defineProps({
    variant: {
      type: String,
      default: 'default',
      validator: (v) => ['default', 'primary', 'success', 'warning', 'danger'].includes(v),
    },
    size: {
      type: String,
      default: 'md',
      validator: (v) => ['sm', 'md'].includes(v),
    },
  })
</script>

<template>
  <span
    :class="[
      'inline-flex items-center font-medium rounded-full',
      size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs',
      variant === 'default' && 'bg-gray-100 text-gray-600',
      variant === 'primary' && 'bg-blue-100 text-blue-700',
      variant === 'success' && 'bg-green-100 text-green-700',
      variant === 'warning' && 'bg-amber-100 text-amber-700',
      variant === 'danger' && 'bg-red-100 text-red-700',
    ]"
  >
    <slot />
  </span>
</template>