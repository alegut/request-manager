// src/shared/net/trace/trace-manager.ts

import type { TraceContext } from './trace.types'
import { genId } from '@/shared/net/request-observability'

export class TraceManager {
  private current: TraceContext | null = null

  startRoot(): TraceContext {
    const ctx: TraceContext = { correlationId: genId() }
    this.current = ctx
    return ctx
  }

  startChild(): TraceContext {
    const cur = this.current
    if (!cur) return this.startRoot()

    const ctx: TraceContext = {
      correlationId: cur.correlationId,
      parentRequestId: genId(),
    }
    this.current = ctx
    return ctx
  }

  get(): TraceContext | null {
    return this.current
  }

  clear() {
    this.current = null
  }
}
