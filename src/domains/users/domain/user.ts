import type { Brand } from './brand'

export type UserId = Brand<number, 'UserId'>

export type User = {
  id: UserId
  name: string
  username: string
  email: string
}

export const toUserId = (value: number): UserId => value as UserId
