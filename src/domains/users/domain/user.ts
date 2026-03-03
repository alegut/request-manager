import type { Opaque } from '@/shared/types/opaque'

export type UserId = Opaque<number, 'UserId'>

export type User = {
  id: UserId
  name: string
  username: string
  email: string
}

export const toUserId = (value: number): UserId => value as UserId
