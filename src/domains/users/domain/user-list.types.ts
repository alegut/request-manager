// src/domains/users/domain/user-list.types.ts

import type { User } from './user'

/**
 * Направление сортировки.
 * Чистый доменный тип.
 */
export type SortDirection = 'asc' | 'desc'

/**
 * Доменная модель сортировки.
 * Не зависит от ag-Grid.
 */
export type UsersSort = {
  field: keyof User
  direction: SortDirection
}

/**
 * Доменная модель фильтрации.
 * Гибкая, но типизированная.
 */
export type UsersFilters = Partial<{
  name: string
  email: string
  username: string
}>

/**
 * Параметры запроса страницы пользователей.
 * Это абстракция бизнес-уровня.
 */
export type UsersPageParams = {
  page: number
  pageSize: number
  sort?: UsersSort | null
  filters?: UsersFilters | null
}

/**
 * Результат пагинированного запроса.
 */
export type UsersPageResult = {
  items: User[]
  total: number
}
