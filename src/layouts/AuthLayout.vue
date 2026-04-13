<script setup>
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50 flex items-center justify-center p-4">
    <!-- Card -->
    <div class="w-full max-w-md">
      <!-- Logo / Brand -->
      <div class="text-center mb-8">
        <div class="inline-flex items-center justify-center w-12 h-12 bg-blue-600 rounded-xl mb-4">
          <svg class="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-gray-900">EventSpace</h1>
        <p class="text-sm text-gray-500 mt-1">Event Management System</p>
      </div>

      <!-- Page content -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
        <RouterView />
      </div>

      <!-- Footer -->
      <p class="text-center text-xs text-gray-400 mt-6">
        &copy; {{ new Date().getFullYear() }} EventSpace. All rights reserved.
      </p>
    </div>
  </div>
</template>