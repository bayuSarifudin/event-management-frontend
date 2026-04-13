<script setup>
  import { ref } from 'vue'
  import { useForm, useField } from 'vee-validate'
  import * as yup from 'yup'
  import { useAuthStore } from '@/stores/auth'
  import { useRouter } from 'vue-router'

  const authStore = useAuthStore()
  const router = useRouter()

  const serverError = ref('')
  const successMessage = ref('')
  const showPassword = ref(false)
  const showConfirm = ref(false)

  const schema = yup.object({
    username: yup
      .string()
      .min(3, 'Username must be at least 3 characters')
      .required('Username is required'),
    email: yup
      .string()
      .email('Enter a valid email address')
      .required('Email is required'),
    password: yup
      .string()
      .min(8, 'Password must be at least 8 characters')
      .required('Password is required'),
    confirmPassword: yup
      .string()
      .oneOf([yup.ref('password')], 'Passwords do not match')
      .required('Please confirm your password'),
  })

  const { handleSubmit, isSubmitting } = useForm({ validationSchema: schema })
  const { value: username, errorMessage: usernameError } = useField('username')
  const { value: email, errorMessage: emailError } = useField('email')
  const { value: password, errorMessage: passwordError } = useField('password')
  const { value: confirmPassword, errorMessage: confirmPasswordError } = useField('confirmPassword')

  const onSubmit = handleSubmit(async (values) => {
    serverError.value = ''
    successMessage.value = ''

    const result = await authStore.register({
      username: values.username,
      email: values.email,
      password: values.password,
    })

    if (result.success) {
      successMessage.value = 'Account created! Redirecting to login...'
      setTimeout(() => router.push({ name: 'Login' }), 1500)
    } else {
      serverError.value = result.message
    }
  })
</script>

<template>
  <div>
    <!-- Heading -->
    <div class="mb-6">
      <h2 class="text-xl font-bold text-gray-900">Create account</h2>
      <p class="text-sm text-gray-500 mt-1">Fill in the form below to get started</p>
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

    <!-- Success -->
    <AppAlert
      v-if="successMessage"
      variant="success"
      class="mb-5"
    >
      {{ successMessage }}
    </AppAlert>

    <!-- Form -->
    <form class="space-y-4" @submit.prevent="onSubmit">
      <!-- Username -->
      <AppInput
        v-model="username"
        label="Username"
        placeholder="Choose a username"
        :error="usernameError"
        required
        id="reg-username"
      >
        <template #prefix>
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </template>
      </AppInput>

      <!-- Email -->
      <AppInput
        v-model="email"
        type="email"
        label="Email"
        placeholder="Enter your email"
        :error="emailError"
        required
        id="reg-email"
      >
        <template #prefix>
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
          </svg>
        </template>
      </AppInput>

      <!-- Password -->
      <AppInput
        v-model="password"
        :type="showPassword ? 'text' : 'password'"
        label="Password"
        placeholder="Create a password"
        :error="passwordError"
        hint="Minimum 8 characters"
        required
        id="reg-password"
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
            <svg v-if="!showPassword" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
            </svg>
          </button>
        </template>
      </AppInput>

      <!-- Confirm Password -->
      <AppInput
        v-model="confirmPassword"
        :type="showConfirm ? 'text' : 'password'"
        label="Confirm Password"
        placeholder="Repeat your password"
        :error="confirmPasswordError"
        required
        id="reg-confirm"
      >
        <template #prefix>
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </template>
        <template #suffix>
          <button
            type="button"
            class="pointer-events-auto cursor-pointer hover:text-gray-600 transition-colors"
            @click="showConfirm = !showConfirm"
          >
            <svg v-if="!showConfirm" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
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
        Create Account
      </AppButton>
    </form>

    <!-- Login link -->
    <p class="text-center text-sm text-gray-500 mt-6">
      Already have an account?
      <RouterLink
        :to="{ name: 'Login' }"
        class="text-blue-600 font-medium hover:underline"
      >
        Sign in
      </RouterLink>
    </p>
  </div>
</template>