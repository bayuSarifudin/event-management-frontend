<script setup>
  import { ref } from 'vue'
  import { useForm, useField } from 'vee-validate'
  import * as yup from 'yup'
  import { useAuthStore } from '@/stores/auth'
  import { useRouter } from 'vue-router'

  const authStore = useAuthStore()
  const router = useRouter()

  const serverError = ref('')
  const showPassword = ref(false)

  // Validasi schema
  const schema = yup.object({
    username: yup.string().required('Username is required'),
    password: yup.string().required('Password is required'),
  })

  const { handleSubmit, isSubmitting } = useForm({ validationSchema: schema })
  const { value: username, errorMessage: usernameError } = useField('username')
  const { value: password, errorMessage: passwordError } = useField('password')

  const onSubmit = handleSubmit(async (values) => {
    serverError.value = ''
    const result = await authStore.login(values)
    if (result.success) {
      // Redirect berdasarkan role
      if (authStore.isAdmin) {
        router.push('/dashboard')
      } else {
        router.push('/')
      }
    } else {
      serverError.value = result.message
    }
  })
</script>

<template>
  <div>
    <!-- Heading -->
    <div class="mb-6">
      <h2 class="text-xl font-bold text-gray-900">Welcome back</h2>
      <p class="text-sm text-gray-500 mt-1">Sign in to your account to continue</p>
    </div>

    <!-- Server error -->
    <AppAlert
      v-if="serverError"
      variant="danger"
      dismissible
      class="mb-5"
      @dismiss="serverError = ''"
    >
      {{ serverError }}
    </AppAlert>

    <!-- Form -->
    <form class="space-y-4" @submit.prevent="onSubmit">
      <!-- Username -->
      <AppInput
        v-model="username"
        label="Username"
        placeholder="Enter your username"
        :error="usernameError"
        required
        id="username"
      >
        <template #prefix>
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </template>
      </AppInput>

      <!-- Password -->
      <AppInput
        v-model="password"
        :type="showPassword ? 'text' : 'password'"
        label="Password"
        placeholder="Enter your password"
        :error="passwordError"
        required
        id="password"
      >
        <template #prefix>
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </template>
        <template #suffix>
          <button
            type="button"
            class="pointer-events-auto cursor-pointer hover:text-gray-600 transition-colors"
            @click="showPassword = !showPassword"
          >
            <!-- Eye icon -->
            <svg v-if="!showPassword" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <!-- Eye off icon -->
            <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
            </svg>
          </button>
        </template>
      </AppInput>

      <!-- Submit -->
      <AppButton
        type="submit"
        :loading="isSubmitting"
        block
        size="lg"
        class="mt-2"
      >
        Sign In
      </AppButton>
    </form>

    <!-- Register link -->
    <p class="text-center text-sm text-gray-500 mt-6">
      Don't have an account?
      <RouterLink
        :to="{ name: 'Register' }"
        class="text-blue-600 font-medium hover:underline"
      >
        Create one
      </RouterLink>
    </p>
  </div>
</template>