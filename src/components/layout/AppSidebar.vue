<script setup>
  import { computed } from 'vue'
  import { useAuthStore } from '@/stores/auth'
  import { useRouter, useRoute } from 'vue-router'

  const authStore = useAuthStore()
  const router = useRouter()
  const route = useRoute()

  defineProps({
    collapsed: { type: Boolean, default: false },
  })

  defineEmits(['toggle'])

  const navItems = computed(() => {
    const items = [
      {
        label: 'Events',
        icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
        to: '/dashboard',
        name: 'DashboardHome',
        exact: true,
      },
    ]

    if (authStore.isSuperAdmin) {
      items.push({
        label: 'Users',
        icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
        to: '/dashboard/users',
        name: 'DashboardUsers',
      })
    }

    return items
  })

  const isActive = (item) => {
    if (item.exact) return route.name === item.name
    return route.path.startsWith(item.to)
  }

  const handleLogout = () => {
    authStore.logout()
    router.push({ name: 'Login' })
  }
</script>

<template>
  <aside
    :class="[
      'h-screen bg-gray-900 text-white flex flex-col transition-all duration-300 shrink-0',
      collapsed ? 'w-16' : 'w-60',
    ]"
  >
    <!-- Logo -->
    <div
      :class="[
        'flex items-center gap-3 border-b border-gray-700/60 h-16 shrink-0 px-4',
        collapsed && 'justify-center',
      ]"
    >
      <div class="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center shrink-0">
        <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      </div>
      <span v-if="!collapsed" class="font-bold text-white text-lg leading-none">EventSpace</span>
    </div>

    <!-- Nav -->
    <nav class="flex-1 overflow-y-auto py-4 px-2 space-y-1">
      <RouterLink
        v-for="item in navItems"
        :key="item.name"
        :to="item.to"
        :class="[
          'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
          isActive(item)
            ? 'bg-blue-600 text-white'
            : 'text-gray-400 hover:text-white hover:bg-gray-800',
          collapsed && 'justify-center',
        ]"
        :title="collapsed ? item.label : ''"
      >
        <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="item.icon" />
        </svg>
        <span v-if="!collapsed">{{ item.label }}</span>
      </RouterLink>
    </nav>

    <!-- Divider -->
    <div class="border-t border-gray-700/60 px-2 py-3 space-y-1">
      <!-- Link ke App -->
      <RouterLink
        to="/"
        :class="[
          'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
          'text-gray-400 hover:text-white hover:bg-gray-800',
          collapsed && 'justify-center',
        ]"
        title="Go to App"
      >
        <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
          />
        </svg>
        <span v-if="!collapsed">View App</span>
      </RouterLink>

      <!-- User info + logout -->
      <div
        :class="['flex items-center gap-3 px-3 py-2.5 rounded-lg', collapsed && 'justify-center']"
      >
        <!-- Avatar -->
        <div
          class="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold shrink-0"
        >
          {{ authStore.user?.username?.charAt(0).toUpperCase() || 'U' }}
        </div>
        <div v-if="!collapsed" class="flex-1 min-w-0">
          <p class="text-sm font-medium text-white truncate">{{ authStore.user?.username }}</p>
          <AppBadge variant="primary" size="sm">{{ authStore.user?.role }}</AppBadge>
        </div>
        <button
          v-if="!collapsed"
          class="text-gray-400 hover:text-red-400 transition-colors shrink-0"
          title="Logout"
          @click="handleLogout"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
        </button>
      </div>

      <!-- Collapsed logout -->
      <button
        v-if="collapsed"
        class="w-full flex items-center justify-center px-3 py-2.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-gray-800 transition-colors"
        title="Logout"
        @click="handleLogout"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
          />
        </svg>
      </button>
    </div>
  </aside>
</template>
