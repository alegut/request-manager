import type { EnterpriseApi } from '@/shared/net/api/enterprise-api'
import type { User, UserId } from '../domain/user'
import { UsersKeys } from './users.keys'

export const USERS_LIST_KEY = 'users:list'
export const USERS_SEARCH_KEY = 'users:search'
export const USER_DETAILS_KEY = (id: UserId) => `users:${id}`

export type UsersApi = {
  list: () => Promise<User[]>
  getById: (id: UserId) => Promise<User>
  search: (query: string) => Promise<User[]>
}

// const buildSearchKey = (query: string) => `${USERS_SEARCH_KEY}:${query.trim().toLowerCase()}`

export const createUsersApi = (api: EnterpriseApi): UsersApi => {
  return {
    list: () =>
      api.call<User[]>('query', {
        key: UsersKeys.list(),
        method: 'GET',
        url: 'https://jsonplaceholder.typicode.com/users',
      }),

    getById: (id) =>
      api.call<User>('query', {
        key: UsersKeys.details(id),
        method: 'GET',
        url: `https://jsonplaceholder.typicode.com/users/${id}`,
      }),

    search: async (query) => {
      const users = await api.call<User[]>('search', {
        key: UsersKeys.search(query),
        method: 'GET',
        url: 'https://jsonplaceholder.typicode.com/users',
      })

      return users.filter((u) => u.name.toLowerCase().includes(query.toLowerCase()))
    },
  }
}
