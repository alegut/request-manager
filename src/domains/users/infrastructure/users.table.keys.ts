// src/domains/users/infrastructure/users.table.keys.ts

import { createKeyBuilder } from '@/shared/net/key/key-builder'
import type { UsersPageParams } from '../domain/user-list.types'

/**
 * Namespace уровня домена.
 * Все ключи таблицы пользователей будут начинаться с:
 * users:table:...
 */
const builder = createKeyBuilder('users', {
  maxLength: 140, // таблицы часто имеют длинные фильтры
})

/**
 * ВАЖНО:
 * Мы НЕ используем raw params.
 * Мы передаём только нормализованные UsersPageParams
 * (после normalizeUsersPageParams).
 *
 * Это предотвращает:
 * - cache explosion
 * - breaker fragmentation
 * - dedupe mismatch
 */

export const UsersTableKeys = {
  /**
   * Ключ для загрузки страницы.
   * Параметризованный → cache per-page.
   */
  page: (params: UsersPageParams): string =>
    builder.build('table:page', {
      page: params.page,
      pageSize: params.pageSize,
      sort: params.sort ?? null,
      filters: params.filters ?? null,
    }),

  /**
   * Глобальный стабильный ключ для потока таблицы.
   * Может использоваться для:
   * - manual abort
   * - global breaker scope
   * - rate limiting
   */
  stream: (): string => builder.build('table:stream'),
}
