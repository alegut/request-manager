// src/shared/net/policies/request-policies.ts

export const Policies = {
  query: {
    concurrency: { kind: 'dedupe' } as const,
    retry: { kind: 'exponential', maxAttempts: 3, baseDelayMs: 200, jitter: true } as const,
    cache: { kind: 'memory-ttl', ttlMs: 30_000, staleWhileRevalidate: true } as const,
    circuitBreaker: {
      kind: 'standard',
      failureThreshold: 5,
      openForMs: 15_000,
      halfOpenMaxSuccesses: 2,
    } as const,
  },

  search: {
    concurrency: { kind: 'takeLatest' } as const,
    retry: { kind: 'none' } as const,
    cache: { kind: 'no-cache' } as const,
    circuitBreaker: { kind: 'none' } as const,
  },

  command: {
    concurrency: { kind: 'queue' } as const,
    retry: { kind: 'exponential', maxAttempts: 5, baseDelayMs: 300, jitter: true } as const,
    cache: { kind: 'no-cache' } as const,
    circuitBreaker: {
      kind: 'standard',
      failureThreshold: 3,
      openForMs: 10_000,
      halfOpenMaxSuccesses: 1,
    } as const,
  },

  realtime: {
    concurrency: { kind: 'takeLatest' } as const,
    retry: { kind: 'none' } as const,
    cache: { kind: 'no-cache' } as const,
    circuitBreaker: { kind: 'none' } as const,
  },
} as const

export type PresetName = keyof typeof Policies
