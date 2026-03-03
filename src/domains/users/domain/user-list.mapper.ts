// src/domains/users/domain/user-list.mapper.ts

import type { User } from './user'
import type { UsersFilters, UsersPageParams, UsersSort } from './user-list.types'

/**
 * ВАЖНО:
 * Этот файл НЕ зависит от ag-Grid.
 * Но мы принимаем "табличный запрос" в виде простых POJO-структур,
 * которые UI может собрать из любой таблицы (ag-Grid, PrimeVue, собственная).
 */

/**
 * Универсальная модель сортировки, которую может собрать UI.
 * (Похожа на ag-Grid sortModel, но это наш доменный DTO.)
 */
export type TableSortModel = ReadonlyArray<{
  field: string
  direction: 'asc' | 'desc'
}>

/**
 * Универсальная модель фильтров.
 * UI приносит только то, что умеет таблица; домен нормализует.
 */
export type TableFilterModel = Readonly<Record<string, unknown>>

/**
 * Универсальная модель "запроса страницы" для таблицы.
 * startRow/endRow позволяют работать и со server-side row model.
 */
export type TablePageRequest = {
  startRow: number
  endRow: number
  sortModel?: TableSortModel
  filterModel?: TableFilterModel
}

/**
 * Разрешённые для сортировки поля.
 * Домен решает, что "можно", а что "нельзя".
 */
const ALLOWED_SORT_FIELDS: ReadonlyArray<keyof User> = ['id', 'name', 'email'] as const

const clampInt = (value: number, min: number, max: number) => {
  const v = Number.isFinite(value) ? Math.trunc(value) : min
  return Math.max(min, Math.min(max, v))
}

const asNonEmptyString = (v: unknown): string | null => {
  if (typeof v !== 'string') return null
  const s = v.trim()
  return s.length ? s : null
}

const mapSort = (sortModel?: TableSortModel): UsersSort | null => {
  const first = sortModel?.[0]
  if (!first) return null

  const field = first.field as keyof User
  if (!ALLOWED_SORT_FIELDS.includes(field)) return null

  const direction = first.direction === 'desc' ? 'desc' : 'asc'
  return { field, direction }
}

/**
 * Маппинг фильтров:
 * - домен знает, какие фильтры поддерживает
 * - любые неизвестные поля отбрасываются
 *
 * Здесь мы поддерживаем только строковые фильтры "contains" семантики
 * (фактическая семантика будет в infrastructure/API).
 */
const mapFilters = (filterModel?: TableFilterModel): UsersFilters | null => {
  if (!filterModel) return null

  const name = asNonEmptyString(filterModel.name)
  const email = asNonEmptyString(filterModel.email)
  const username = asNonEmptyString(filterModel.username)

  const filters: UsersFilters = {}
  if (name) filters.name = name
  if (email) filters.email = email
  if (username) filters.username = username

  return Object.keys(filters).length ? filters : null
}

/**
 * Нормализованный конвертер "табличного запроса" → доменный UsersPageParams.
 *
 * Конвенция домена:
 * - page: 1-based (удобнее для людей и логирования)
 * - pageSize: рассчитывается из диапазона строк
 */
export const toUsersPageParams = (req: TablePageRequest): UsersPageParams => {
  const startRow = clampInt(req.startRow, 0, Number.MAX_SAFE_INTEGER)
  const endRow = clampInt(req.endRow, startRow + 1, Number.MAX_SAFE_INTEGER)

  const pageSize = clampInt(endRow - startRow, 1, 500)
  const page = Math.floor(startRow / pageSize) + 1

  return {
    page,
    pageSize,
    sort: mapSort(req.sortModel),
    filters: mapFilters(req.filterModel),
  }
}

/**
 * Дополнительная нормализация, если параметры приходят не из таблицы,
 * а из другого источника (например, URL query).
 */
export const normalizeUsersPageParams = (p: UsersPageParams): UsersPageParams => {
  const pageSize = clampInt(p.pageSize, 1, 500)
  const page = clampInt(p.page, 1, Number.MAX_SAFE_INTEGER)

  const sort = p.sort ?? null
  const filters = p.filters ?? null

  return { page, pageSize, sort, filters }
}
