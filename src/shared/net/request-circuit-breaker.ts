// src/shared/net/request-circuit-breaker.ts

import type { CircuitBreakerPolicy } from './request.types'

type BreakerState =
  | { state: 'closed'; failures: number }
  | { state: 'open'; until: number }
  | { state: 'half-open'; successes: number; failures: number; until: number }

const nowMs = () => Date.now()

export class CircuitBreaker {
  private breakers = new Map<string, BreakerState>()

  check(
    key: string,
    policy: CircuitBreakerPolicy,
  ): { ok: true } | { ok: false; retryAfterMs: number } {
    if (policy.kind === 'none') return { ok: true }

    const st = this.breakers.get(key) ?? ({ state: 'closed', failures: 0 } satisfies BreakerState)
    const now = nowMs()

    if (st.state === 'open') {
      if (now >= st.until) {
        const next: BreakerState = {
          state: 'half-open',
          successes: 0,
          failures: 0,
          until: now + policy.openForMs,
        }
        this.breakers.set(key, next)
        return { ok: true }
      }
      return { ok: false, retryAfterMs: Math.max(0, st.until - now) }
    }

    if (st.state === 'half-open') {
      if (now >= st.until) {
        const next: BreakerState = { state: 'open', until: now + policy.openForMs }
        this.breakers.set(key, next)
        return { ok: false, retryAfterMs: policy.openForMs }
      }
      return { ok: true }
    }

    return { ok: true }
  }

  record(key: string, policy: CircuitBreakerPolicy, result: { ok: boolean }) {
    if (policy.kind === 'none') return

    const st = this.breakers.get(key) ?? ({ state: 'closed', failures: 0 } satisfies BreakerState)
    const now = nowMs()

    if (st.state === 'closed') {
      if (result.ok) {
        if (st.failures !== 0) this.breakers.set(key, { state: 'closed', failures: 0 })
        return
      }

      const failures = st.failures + 1
      if (failures >= policy.failureThreshold) {
        this.breakers.set(key, { state: 'open', until: now + policy.openForMs })
      } else {
        this.breakers.set(key, { state: 'closed', failures })
      }
      return
    }

    if (st.state === 'open') return

    // half-open
    if (result.ok) {
      const successes = st.successes + 1
      if (successes >= policy.halfOpenMaxSuccesses) {
        this.breakers.set(key, { state: 'closed', failures: 0 })
      } else {
        this.breakers.set(key, {
          state: 'half-open',
          successes,
          failures: st.failures,
          until: st.until,
        })
      }
      return
    }

    this.breakers.set(key, { state: 'open', until: now + policy.openForMs })
  }
}
