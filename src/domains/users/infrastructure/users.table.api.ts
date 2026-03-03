// src/domains/users/infrastructure/users.table.api.ts

import type { EnterpriseApi } from '@/shared/net/api/enterprise-api'
import type { UsersPageParams, UsersPageResult } from '../domain/user-list.types'

import { normalizeUsersPageParams } from '../domain/user-list.mapper'
import { UsersTableKeys } from './users.table.keys'
import type { User } from '../domain/user'

type RawUsersResponse = User[]

export type UsersTableApi = {
  getPage: (params: UsersPageParams) => Promise<UsersPageResult>
}

export const createUsersTableApi = (api: EnterpriseApi): UsersTableApi => {
  const getPage: UsersTableApi['getPage'] = async (rawParams) => {
    const params = normalizeUsersPageParams(rawParams)

    const key = UsersTableKeys.page(params)

    const expandUsers = (users: User[], copies: number): User[] => {
      const result: User[] = []

      for (let i = 0; i < copies; i++) {
        for (const user of users) {
          result.push({
            ...user,
            id: (user.id + i * users.length) as typeof user.id,
            name: `${user.name} ${i}`,
          })
        }
      }

      return result
    }

    /**
     * 1️⃣ Загружаем всех пользователей.
     * TTL + dedupe + retry + breaker работают на этом уровне.
     */
    const baseUsers = await api.call<RawUsersResponse>('query', {
      key, // важно: ключ параметризованный
      method: 'GET',
      url: 'https://jsonplaceholder.typicode.com/users',
    })
    const users = expandUsers(baseUsers, 50) // 10 * 50 = 500 пользователей

    /**
     * 2️⃣ Фильтрация (эмуляция server-side)
     */
    let filtered = users

    if (params.filters?.name) {
      const q = params.filters.name.toLowerCase()
      filtered = filtered.filter((u) => u.name.toLowerCase().includes(q))
    }

    if (params.filters?.email) {
      const q = params.filters.email.toLowerCase()
      filtered = filtered.filter((u) => u.email.toLowerCase().includes(q))
    }

    if (params.filters?.username) {
      const q = params.filters.username.toLowerCase()
      filtered = filtered.filter((u) => u.username.toLowerCase().includes(q))
    }

    /**
     * 3️⃣ Сортировка
     */
    if (params.sort) {
      const { field, direction } = params.sort

      filtered = [...filtered].sort((a, b) => {
        const av = a[field]
        const bv = b[field]

        if (av === bv) return 0

        const result = av > bv ? 1 : -1
        return direction === 'asc' ? result : -result
      })
    }

    /**
     * 4️⃣ Пагинация
     */
    const start = (params.page - 1) * params.pageSize
    const end = start + params.pageSize

    const pageItems = filtered.slice(start, end)

    return {
      items: pageItems,
      total: filtered.length,
    }
  }

  return { getPage }
}
