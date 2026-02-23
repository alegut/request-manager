// src/shared/net/scope/request-scope.ts

import { RequestManager } from '@/shared/net/request-manager'

export class RequestScope {
  private keys = new Set<string>()

  constructor(private readonly rm: RequestManager) {}

  track(key: string) {
    this.keys.add(key)
  }

  abortAll() {
    for (const k of this.keys) {
      this.rm.abort(k)
    }
    this.keys.clear()
  }
}
