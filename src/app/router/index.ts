import { createRouter, createWebHistory } from 'vue-router'
import { usersRoutes } from '@/domains/users/routes/users.routes'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('../layouts/AppLayout.vue'),
      children: [...usersRoutes],
    },
  ],
})
