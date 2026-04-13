import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  // Auth routes
  {
    path: '/auth',
    component: () => import('@/layouts/AuthLayout.vue'),
    meta: { requiresGuest: true },
    children: [
      {
        path: 'login',
        name: 'Login',
        component: () => import('@/pages/auth/LoginPage.vue'),
      },
      {
        path: 'register',
        name: 'Register',
        component: () => import('@/pages/auth/RegisterPage.vue'),
      },
    ],
  },

  // Redirect /login -> /auth/login
  {
    path: '/login',
    redirect: { name: 'Login' },
  },
  {
    path: '/register',
    redirect: { name: 'Register' },
  },

  // Dashboard routes (admin & superadmin only)
  {
    path: '/dashboard',
    component: () => import('@/layouts/DashboardLayout.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      {
        path: '',
        name: 'DashboardHome',
        component: () => import('@/pages/dashboard/EventsPage.vue'),
      },
      {
        path: 'events/:id',
        name: 'DashboardEventDetail',
        component: () => import('@/pages/dashboard/EventDetailPage.vue'),
      },
      {
        path: 'events/:id/participants',
        name: 'DashboardEventParticipants',
        component: () => import('@/pages/dashboard/EventParticipantsPage.vue'),
      },
      {
        path: 'users',
        name: 'DashboardUsers',
        component: () => import('@/pages/dashboard/UsersPage.vue'),
        meta: { requiresSuperAdmin: true },
      },
    ],
  },

  // App routes (all user)
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'EventList',
        component: () => import('@/pages/app/EventListPage.vue'),
      },
      {
        path: 'events/:id',
        name: 'EventDetail',
        component: () => import('@/pages/app/EventDetailPage.vue'),
      },
    ],
  },

  // Fallback
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Navigation Guards
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  // log in needed
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return next({ name: 'Login' })
  }

  // guest only (login/register) — if logged in, redirect
  if (to.meta.requiresGuest && authStore.isAuthenticated) {
    return next(authStore.isAdmin ? '/dashboard' : '/')
  }

  // admin only
  if (to.meta.requiresAdmin && !authStore.isAdmin) {
    return next({ name: 'EventList' })
  }

  // superadmin only
  if (to.meta.requiresSuperAdmin && !authStore.isSuperAdmin) {
    return next({ name: 'DashboardHome' })
  }

  next()
})

export default router
