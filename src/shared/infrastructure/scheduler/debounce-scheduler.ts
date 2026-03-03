export type CancelFn = () => void

export type DebounceScheduler = {
  schedule: (delayMs: number, job: () => void) => CancelFn
}
