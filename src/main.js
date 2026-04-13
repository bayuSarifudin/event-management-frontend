import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from '@/router'
import App from './App.vue'
import './style.css'
import { clickOutside } from '@/directives/clickOutside'

// Global components
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppBadge from '@/components/ui/AppBadge.vue'
import AppAlert from '@/components/ui/AppAlert.vue'
import AppModal from '@/components/ui/AppModal.vue'
import AppTable from '@/components/ui/AppTable.vue'
import AppPagination from '@/components/ui/AppPagination.vue'
import ToastContainer from '@/components/ui/ToastContainer.vue'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.directive('click-outside', clickOutside) // tambah ini

// Register global
app.component('AppButton', AppButton)
app.component('AppInput', AppInput)
app.component('AppBadge', AppBadge)
app.component('AppAlert', AppAlert)
app.component('AppModal', AppModal)
app.component('AppTable', AppTable)
app.component('AppPagination', AppPagination)
app.component('ToastContainer', ToastContainer)

app.mount('#app')