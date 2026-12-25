import { prepareRound } from './round'
import type { Settings } from './roster'

self.onmessage = (event: MessageEvent<Settings>) => {
  try {
    self.postMessage(prepareRound(event.data))
  } catch {
    self.postMessage(null)
  }
}
