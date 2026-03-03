import type { RouteRecordRaw } from 'vue-router'

export const usersRoutes: RouteRecordRaw[] = [
  {
    path: 'users/search',
    component: () => import('../ui/pages/UsersSearchPage.vue'),
  },
  {
    path: 'users/:id',
    component: () => import('../ui/pages/UserDetailsPage.vue'),
  },
  {
    path: 'users/infinite',
    component: () => import('../ui/pages/UsersInfiniteScrollPage.vue'),
  },
  {
    path: 'users/pagination',
    component: () => import('../ui/pages/UsersPaginatedPage.vue'),
  },
]
