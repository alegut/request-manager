// src/shared/net/trace/contextual-request-manager.ts

import type { RequestOptions } from '@/shared/net/request.types'
import { RequestManager } from '@/shared/net/request-manager'
import type { TraceManager } from './trace-manager'

export class ContextualRequestManager {
  constructor(
    private readonly rm: RequestManager,
    private readonly trace: TraceManager,
    private readonly opts?: {
      correlationIdHeader?: string // default: x-correlation-id
      parentRequestIdHeader?: string // default: x-parent-request-id
    },
  ) {}

  async request<T>(opts: RequestOptions<T>): Promise<T> {
    const ctx = this.trace.get()
    const correlationIdHeader = this.opts?.correlationIdHeader ?? 'x-correlation-id'
    const parentRequestIdHeader = this.opts?.parentRequestIdHeader ?? 'x-parent-request-id'

    const headers = {
      ...opts.headers,
      ...(ctx ? { [correlationIdHeader]: ctx.correlationId } : {}),
      ...(ctx?.parentRequestId ? { [parentRequestIdHeader]: ctx.parentRequestId } : {}),
    }

    return this.rm.request({ ...opts, headers })
  }
}
