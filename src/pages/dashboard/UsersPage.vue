<script setup>
  import { ref, onMounted, watch } from 'vue'
  import { useUsersStore } from '@/stores/users'
  import { useToast } from '@/composables/useToast'
  import { useDebounceFn } from '@vueuse/core'

  const usersStore = useUsersStore()
  const toast = useToast()

  const search = ref('')
  const roleFilter = ref('')
  const currentPage = ref(1)
  const pageSize = 10

  const promotingUser = ref(null)
  const showPromoteModal = ref(false)

  const columns = [
    { key: 'id', label: '#', width: '60px' },
    { key: 'username', label: 'Username' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role', width: '120px' },
    { key: 'actions', label: '', width: '100px' },
  ]

  const roleOptions = [
    { label: 'All Roles', value: '' },
    { label: 'User', value: 'user' },
    { label: 'Admin', value: 'admin' },
  ]

  const loadUsers = () => {
    usersStore.fetchUsers({
      page: currentPage.value,
      page_size: pageSize,
      username: search.value || undefined,
      role: roleFilter.value || undefined,
    })
  }

  const debouncedSearch = useDebounceFn(() => {
    currentPage.value = 1
    loadUsers()
  }, 400)

  watch(search, debouncedSearch)
  watch(roleFilter, () => {
    currentPage.value = 1
    loadUsers()
  })
  watch(currentPage, loadUsers)
  onMounted(loadUsers)

  const confirmPromote = (user) => {
    promotingUser.value = user
    showPromoteModal.value = true
  }

  const handlePromote = async () => {
    try {
      await usersStore.promoteUser(promotingUser.value.id)
      toast.success(`${promotingUser.value.username} has been promoted to admin`)
      showPromoteModal.value = false
      loadUsers()
    } catch {
      toast.error('Failed to promote user')
    }
  }

  const roleVariant = (role) => {
    if (role === 'superadmin') return 'danger'
    if (role === 'admin') return 'primary'
    return 'default'
  }
</script>

<template>
  <div class="space-y-5">
    <!-- Header -->
    <div>
      <h1 class="text-xl font-bold text-gray-900">Users</h1>
      <p class="text-sm text-gray-500 mt-0.5">Manage users and their roles</p>
    </div>

    <!-- Filters -->
    <div class="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3 flex-wrap">
      <AppInput v-model="search" placeholder="Search by username..." class="flex-1 min-w-48">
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

      <!-- Role filter -->
      <select
        v-model="roleFilter"
        class="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-700"
      >
        <option v-for="opt in roleOptions" :key="opt.value" :value="opt.value">
          {{ opt.label }}
        </option>
      </select>
    </div>

    <!-- Table -->
    <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <AppTable
        :columns="columns"
        :rows="usersStore.users"
        :loading="usersStore.loading"
        empty-text="No users found"
      >
        <template #cell-role="{ value }">
          <AppBadge :variant="roleVariant(value)">{{ value }}</AppBadge>
        </template>

        <template #cell-actions="{ row }">
          <AppButton
            v-if="row.role === 'user'"
            size="sm"
            variant="outline"
            @click="confirmPromote(row)"
          >
            Promote
          </AppButton>
          <span v-else class="text-xs text-gray-400">—</span>
        </template>
      </AppTable>

      <div class="px-4 border-t border-gray-100">
        <AppPagination
          v-model:current-page="currentPage"
          :total-count="usersStore.meta.count"
          :page-size="pageSize"
        />
      </div>
    </div>
  </div>

  <!-- Promote Confirm Modal -->
  <AppModal v-model="showPromoteModal" title="Promote User" size="sm">
    <p class="text-sm text-gray-600">
      Promote <span class="font-semibold text-gray-900">{{ promotingUser?.username }}</span> to
      <span class="font-semibold text-blue-600">Admin</span>? They will gain access to the
      dashboard.
    </p>
    <template #footer>
      <AppButton variant="outline" @click="showPromoteModal = false">Cancel</AppButton>
      <AppButton @click="handlePromote">Promote to Admin</AppButton>
    </template>
  </AppModal>
</template>
