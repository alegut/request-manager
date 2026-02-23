// src/shared/net/api/enterprise-api.ts

import type { RequestOptions } from '@/shared/net/request.types'
import { Policies, type PresetName } from '@/shared/net/policies/request-policies'
import { ContextualRequestManager } from '@/shared/net/trace/contextual-request-manager'

export class EnterpriseApi {
  constructor(private readonly rm: ContextualRequestManager) {}

  async call<T>(
    preset: PresetName,
    opts: Omit<RequestOptions<T>, 'concurrency' | 'retry' | 'cache' | 'circuitBreaker'>,
  ): Promise<T> {
    const policy = Policies[preset]
    return this.rm.request({ ...opts, ...policy })
  }
}
