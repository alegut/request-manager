import type { DebounceScheduler, CancelFn } from './debounce-scheduler'

export const createWindowDebounceScheduler = (): DebounceScheduler => {
  const schedule: DebounceScheduler['schedule'] = (delayMs, job) => {
    const id = window.setTimeout(job, delayMs)
    const cancel: CancelFn = () => window.clearTimeout(id)
    return cancel
  }

  return { schedule }
}
