import { generateFloor } from './endless'
import type { Track } from './progress'

self.onmessage = ({ data }: MessageEvent<{ track: Track, level: number }>) => {
  self.postMessage(generateFloor(data.track, data.level))
}
