import { ref } from 'vue'

const toasts = ref([])

let idCounter = 0

export function useToast() {
  const add = (message, type = 'info', duration = 3500) => {
    const id = ++idCounter
    toasts.value.push({ id, message, type })
    setTimeout(() => remove(id), duration)
  }

  const remove = (id) => {
    const index = toasts.value.findIndex((t) => t.id === id)
    if (index !== -1) toasts.value.splice(index, 1)
  }

  return {
    toasts,
    success: (msg) => add(msg, 'success'),
    error: (msg) => add(msg, 'danger'),
    info: (msg) => add(msg, 'info'),
    warning: (msg) => add(msg, 'warning'),
    remove,
  }
}