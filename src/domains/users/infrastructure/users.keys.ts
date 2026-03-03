import { createKeyBuilder } from '@/shared/net/key/key-builder'

const usersKey = createKeyBuilder('users')

export const UsersKeys = {
  list: () => usersKey.build('list'),

  search: (query: string) => usersKey.build('search', { query }),

  details: (id: string | number) => usersKey.build('details', { id }),
}
