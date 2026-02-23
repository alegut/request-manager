// src/shared/net/request-cache.ts

export type CacheEntry = {
  expiresAt: number
  value: unknown
  revalidate?: Promise<unknown> | null // stale-while-revalidate
}

export class MemoryCache {
  private cache = new Map<string, CacheEntry>()

  get(key: string) {
    return this.cache.get(key)
  }

  set(key: string, entry: CacheEntry) {
    this.cache.set(key, entry)
  }

  clearAll() {
    this.cache.clear()
  }

  clearByPrefix(prefix: string) {
    for (const k of this.cache.keys()) {
      if (k.startsWith(prefix)) this.cache.delete(k)
    }
  }
}
