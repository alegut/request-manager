// src/shared/net/request-rate-limit.ts

import type { RateLimitPolicy } from './request.types'

type TokenBucket = {
  capacity: number
  refillPerSec: number
  tokens: number
  lastRefillAt: number // ms epoch
}

const nowMs = () => Date.now()

export class RateLimiter {
  private globalBucket: TokenBucket | null = null
  private perKeyBuckets = new Map<string, TokenBucket>()

  private refillBucket(b: TokenBucket) {
    const now = nowMs()
    const elapsedSec = Math.max(0, (now - b.lastRefillAt) / 1000)
    const refill = elapsedSec * b.refillPerSec
    b.tokens = Math.min(b.capacity, b.tokens + refill)
    b.lastRefillAt = now
  }

  private getOrCreateBucket(
    scope: 'global' | 'per-key',
    key: string,
    pol: Extract<RateLimitPolicy, { kind: 'token-bucket' }>,
  ) {
    if (scope === 'global') {
      if (!this.globalBucket) {
        this.globalBucket = {
          capacity: pol.capacity,
          refillPerSec: pol.refillPerSec,
          tokens: pol.capacity,
          lastRefillAt: nowMs(),
        }
      }
      this.globalBucket.capacity = pol.capacity
      this.globalBucket.refillPerSec = pol.refillPerSec
      this.globalBucket.tokens = Math.min(this.globalBucket.tokens, pol.capacity)
      return this.globalBucket
    }

    const existing = this.perKeyBuckets.get(key)
    if (existing) {
      existing.capacity = pol.capacity
      existing.refillPerSec = pol.refillPerSec
      existing.tokens = Math.min(existing.tokens, pol.capacity)
      return existing
    }

    const created: TokenBucket = {
      capacity: pol.capacity,
      refillPerSec: pol.refillPerSec,
      tokens: pol.capacity,
      lastRefillAt: nowMs(),
    }
    this.perKeyBuckets.set(key, created)
    return created
  }

  async consume(
    key: string,
    policy: RateLimitPolicy,
  ): Promise<{ ok: true } | { ok: false; retryAfterMs: number }> {
    if (policy.kind === 'none') return { ok: true }

    const bucket = this.getOrCreateBucket(policy.scope, key, policy)
    this.refillBucket(bucket)

    if (bucket.tokens >= 1) {
      bucket.tokens -= 1
      return { ok: true }
    }

    const deficit = 1 - bucket.tokens
    const sec = deficit / Math.max(0.0001, bucket.refillPerSec)
    const retryAfterMs = Math.ceil(sec * 1000)

    return { ok: false, retryAfterMs }
  }
}
