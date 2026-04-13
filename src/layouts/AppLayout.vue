<script setup>
  import { ref } from 'vue'
  import AppSidebar from '@/components/layout/AppSidebar.vue'
  import AppHeader from '@/components/layout/AppHeader.vue'

  const collapsed = ref(false)
</script>

<template>
  <div class="flex h-screen bg-gray-50 overflow-hidden">
    <!-- Sidebar -->
    <AppSidebar :collapsed="collapsed" @toggle="collapsed = !collapsed" />

    <!-- Main content -->
    <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
      <!-- Top bar -->
      <AppHeader />

      <!-- Page content -->
      <main class="flex-1 overflow-y-auto p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
