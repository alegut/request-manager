export type KeyParams = Record<string, unknown>

type KeyBuilderOptions = {
  maxLength?: number
}

const DEFAULT_MAX_LENGTH = 120

const normalizeValue = (value: unknown): string => {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value.trim().toLowerCase()
  if (typeof value === 'number') return String(value)
  if (typeof value === 'boolean') return value ? '1' : '0'

  if (Array.isArray(value)) {
    return value.map(normalizeValue).sort().join(',')
  }

  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}:${normalizeValue(v)}`)
      .join('|')
  }

  return String(value)
}

// быстрый детерминированный hash (без crypto, чтобы не тащить async)
const hashString = (input: string): string => {
  let hash = 0
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash).toString(36)
}

export const createKeyBuilder = (namespace: string, options?: KeyBuilderOptions) => {
  const maxLength = options?.maxLength ?? DEFAULT_MAX_LENGTH

  const build = (name: string, params?: KeyParams): string => {
    const base =
      !params || Object.keys(params).length === 0
        ? `${namespace}:${name}`
        : `${namespace}:${name}:${normalizeValue(params)}`

    if (base.length <= maxLength) return base

    const hash = hashString(base)
    const prefix = base.slice(0, Math.floor(maxLength / 2))

    return `${prefix}#${hash}`
  }

  return { build }
}
