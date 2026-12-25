import { arrayUnion, doc, getDoc, runTransaction } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { readProgress, recordClear, type Track } from '../christmas/progress'

const previewKey = 'mind-games:christmas:preview:v1'
const guestKey = 'mind-games:christmas:guest:v1'

export function isPreview() {
  return ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
}

function localKey() {
  return isPreview() ? previewKey : guestKey
}

function localProgress() {
  return readProgress(JSON.parse(localStorage.getItem(localKey()) ?? 'null'))
}

export async function loadChristmas(uid?: string) {
  if (isPreview() || !uid) return localProgress()
  const snapshot = await getDoc(doc(firestore, 'users', uid))
  return readProgress(snapshot.data()?.christmas)
}

export async function clearChristmas(track: Track, level: number, moves: number, endless: boolean, uid?: string) {
  if (isPreview() || !uid) {
    const result = recordClear(localProgress(), track, level, moves, endless)
    localStorage.setItem(localKey(), JSON.stringify(result.progress))
    return result
  }
  const player = doc(firestore, 'users', uid)
  return runTransaction(firestore, async tx => {
    const snapshot = await tx.get(player)
    const current = readProgress(snapshot.data()?.christmas)
    const result = recordClear(current, track, level, moves, endless)
    const { sleigh, chimney } = result.progress
    if (current !== result.progress) {
      tx.set(player, {
        christmas: result.progress,
        christmas_sleigh: sleigh.length,
        christmas_chimney: chimney.length,
        christmas_total: sleigh.length + chimney.length,
        christmas_sleigh_endless: result.progress.endless.sleigh,
        christmas_chimney_endless: result.progress.endless.chimney,
        ...(result.earned.length ? { unlockedTags: arrayUnion(...result.earned) } : {}),
      }, { merge: true })
    }
    return result
  })
}
