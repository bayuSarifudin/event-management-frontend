# EventSpace — Event Management Frontend

A modern, role-based frontend application for managing events, tracks, sessions, and participant registrations. Built with Vue 3 and powered by a Django REST API backend.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the App](#running-the-app)
- [Available Scripts](#available-scripts)
- [Routing & Access Control](#routing--access-control)
- [Role Guide](#role-guide)
- [API Integration](#api-integration)
- [Global Components](#global-components)
- [State Management](#state-management)

---

## Overview

EventSpace is a full-featured event management frontend that connects to a Django REST API. It supports three user roles — **superadmin**, **admin**, and **user** — each with their own dedicated interface. Admins manage events through a dashboard, while regular users browse and register for events through the public-facing app.

---

## Features

### Authentication
- User registration and login with JWT
- Auto token refresh on expiry (silent re-authentication)
- Role-based redirect after login
- Protected routes with navigation guards

### Dashboard (Admin & Superadmin)
- Create, view, and delete events
- Manage tracks per event (create, edit, delete)
- Manage sessions per track (create, edit, delete)
- View registered participants per event
- Searchable and paginated event list

### Superadmin Exclusive
- View all users with role filter
- Promote regular users to admin

### Public App (All Roles)
- Browse all upcoming events with search and pagination
- View event detail including full program schedule (tracks & sessions)
- Register for an event
- Unregister from a previously registered event
- Visual indicator for registered events and full events

---

## Tech Stack

| Category | Library / Tool |
|---|---|
| Framework | Vue 3 (Composition API + `<script setup>`) |
| Build Tool | Vite 8 |
| Routing | Vue Router 4 |
| State Management | Pinia 3 |
| HTTP Client | Axios 1 |
| Styling | Tailwind CSS v4.2 |
| Form Validation | Vee-Validate 4 + Yup 1 |
| Utilities | @vueuse/core, dayjs |
| Linting | ESLint 10 + eslint-plugin-vue |
| Formatting | Prettier 3 |

---

## Project Structure

```
src/
├── api/                    # Axios instance + per-resource API modules
│   ├── axios.js            # Base instance with JWT interceptors
│   ├── auth.js
│   ├── events.js
│   ├── tracks.js
│   ├── sessions.js
│   ├── registrations.js
│   └── users.js
│
├── components/
│   ├── ui/                 # Global reusable UI components
│   │   ├── AppButton.vue
│   │   ├── AppInput.vue
│   │   ├── AppBadge.vue
│   │   ├── AppAlert.vue
│   │   ├── AppModal.vue
│   │   ├── AppTable.vue
│   │   ├── AppPagination.vue
│   │   └── ToastContainer.vue
│   └── layout/
│       ├── AppHeader.vue   # Top navigation for public app
│       └── AppSidebar.vue  # Sidebar navigation for dashboard
│
├── composables/
│   └── useToast.js         # Global toast notification system
│
├── directives/
│   └── clickOutside.js     # v-click-outside directive
│
├── layouts/
│   ├── AuthLayout.vue      # Centered card layout for login/register
│   ├── DashboardLayout.vue # Sidebar + topbar layout for admin
│   └── AppLayout.vue       # Header + content layout for public app
│
├── pages/
│   ├── auth/
│   │   ├── LoginPage.vue
│   │   └── RegisterPage.vue
│   ├── dashboard/
│   │   ├── EventsPage.vue
│   │   ├── EventDetailPage.vue
│   │   ├── EventParticipantsPage.vue
│   │   └── UsersPage.vue
│   └── app/
│       ├── EventListPage.vue
│       └── EventDetailPage.vue
│
├── router/
│   └── index.js            # Routes + navigation guards
│
├── stores/
│   ├── auth.js
│   ├── events.js
│   ├── tracks.js
│   ├── sessions.js
│   ├── registrations.js
│   └── users.js
│
├── App.vue
├── main.js
└── style.css               # Tailwind v4 config + design tokens
```

---

## Prerequisites

Make sure the following are installed on your machine before proceeding:

- **Node.js** v18 or higher — [nodejs.org](https://nodejs.org)
- **npm** v9 or higher (bundled with Node.js)
- A running instance of the **Django REST API** backend

> You can verify your versions by running:
> ```bash
> node -v
> npm -v
> ```

---

## Installation

**1. Clone or extract the repository**

If cloning from Git:
```bash
git clone https://github.com/your-username/event-management-frontend.git
cd event-management-frontend
```

If using the zip file:
```bash
unzip event-management-frontend-main.zip
cd event-management-frontend-main
```

**2. Install dependencies**

```bash
npm install
```

---

## Environment Variables

Create a `.env` file in the root of the project. A template is already provided — you can copy and edit it:

```bash
cp .env .env.local
```

Open `.env` (or `.env.local`) and set the base URL of your Django API:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

Change the value to match wherever your backend is running. For example:

```env
# Local development
VITE_API_BASE_URL=http://localhost:8000/api

# Staging
VITE_API_BASE_URL=https://api.staging.yourapp.com/api

# Production
VITE_API_BASE_URL=https://api.yourapp.com/api
```

> **Note:** All environment variables must be prefixed with `VITE_` to be accessible inside Vue components.

---

## Running the App

### Development

Starts the dev server with hot module replacement (HMR):

```bash
npm run dev
```

The app will be available at `http://localhost:5173` by default.

> Make sure your Django backend is also running and accessible at the URL defined in `VITE_API_BASE_URL`.

### Production Build

Compiles and minifies the app for production:

```bash
npm run build
```

Output goes to the `dist/` folder. You can then serve it with any static file server (Nginx, Caddy, Vercel, etc.).

### Preview Production Build Locally

Serves the production build locally to verify it before deploying:

```bash
npm run preview
```

---

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint and auto-fix issues |
| `npm run format` | Format all files in `src/` with Prettier |

---

## Routing & Access Control

Navigation guards are applied globally in `src/router/index.js`. Here is how routes are protected:

| Route | Path | Access |
|---|---|---|
| Login | `/auth/login` | Guest only (redirects if logged in) |
| Register | `/auth/register` | Guest only (redirects if logged in) |
| App — Event List | `/` | All authenticated users |
| App — Event Detail | `/events/:id` | All authenticated users |
| Dashboard — Events | `/dashboard` | Admin & Superadmin only |
| Dashboard — Event Detail | `/dashboard/events/:id` | Admin & Superadmin only |
| Dashboard — Participants | `/dashboard/events/:id/participants` | Admin & Superadmin only |
| Dashboard — Users | `/dashboard/users` | Superadmin only |

**Redirect behavior after login:**
- `superadmin` / `admin` → `/dashboard`
- `user` → `/`

**Redirect behavior when not logged in:**
- Any protected route → `/auth/login`

---

## Role Guide

The app supports three roles decoded from the JWT payload:

| Role | Dashboard Access | Users Page | Promote Users | Register for Events |
|---|---|---|---|---|
| `user` | ✗ | ✗ | ✗ | ✓ |
| `admin` | ✓ | ✗ | ✗ | ✓ |
| `superadmin` | ✓ | ✓ | ✓ | ✓ |

> Role information is decoded from the JWT access token payload on login and stored in the Pinia auth store and `localStorage`.

---

## API Integration

The app communicates with the Django REST API through a centralized Axios instance at `src/api/axios.js`.

**Key behaviors:**

- Every request automatically attaches the `Authorization: Bearer <token>` header if a token exists in `localStorage`
- On a `401 Unauthorized` response, the app silently attempts to refresh the access token using the stored refresh token
- If the refresh also fails (e.g. refresh token expired), the user is logged out and redirected to `/login`

**API modules:**

| File | Endpoints covered |
|---|---|
| `api/auth.js` | `/auth/register/`, `/auth/login/`, `/auth/refresh/` |
| `api/events.js` | `/events/`, `/events/:id/`, `/events/:id/registrations/` |
| `api/tracks.js` | `/tracks/`, `/tracks/:id/` |
| `api/sessions.js` | `/sessions/`, `/sessions/:id/` |
| `api/registrations.js` | `/registrations/`, `/registrations/:id/` |
| `api/users.js` | `/users/`, `/users/promote/` |

---

## Global Components

The following components are registered globally in `main.js` and can be used anywhere without importing:

| Component | Description |
|---|---|
| `<AppButton>` | Button with variants (`primary`, `secondary`, `danger`, `ghost`, `outline`), sizes, and loading state |
| `<AppInput>` | Text input with label, error message, hint, and prefix/suffix icon slots |
| `<AppBadge>` | Inline status badge with color variants |
| `<AppAlert>` | Alert box with icon, title, dismissible option, and color variants |
| `<AppModal>` | Accessible modal dialog with header, body, footer slots, and ESC-to-close |
| `<AppTable>` | Data table with named cell slots, loading skeleton, and empty state |
| `<AppPagination>` | Pagination with ellipsis, page range display, and prev/next controls |
| `<ToastContainer>` | Fixed-position toast notification container (used via `useToast()` composable) |

**Using the toast system:**

```js
import { useToast } from '@/composables/useToast'

const toast = useToast()

toast.success('Event created successfully')
toast.error('Something went wrong')
toast.info('Please check your email')
toast.warning('Event is almost full')
```

---

## State Management

Pinia stores are located in `src/stores/`:

| Store | Manages |
|---|---|
| `auth.js` | Authenticated user, tokens, login/logout/register actions, role getters |
| `events.js` | Event list, current event detail, CRUD actions |
| `tracks.js` | Track CRUD actions |
| `sessions.js` | Session CRUD actions |
| `registrations.js` | User's registrations, register/unregister, lookup helpers |
| `users.js` | User list (admin), promote action |

Auth state and tokens are persisted to `localStorage` and rehydrated on app load, so users remain logged in across page refreshes.