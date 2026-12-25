import { arrayUnion, doc, getDoc, runTransaction } from 'firebase/firestore'
import { firestore } from '@/lib/firebase'
import { addMatch, emptyStats, type BotStats, type MatchRecord } from '../bots/record'

const guestKey = 'mind-games:guest:bot-matches'

export async function loadBotStats(uid?: string): Promise<BotStats> {
  if (!uid) {
    const saved = localStorage.getItem(guestKey)
    return saved ? JSON.parse(saved) : emptyStats
  }
  const profile = await getDoc(doc(firestore, 'users', uid))
  return profile.data()?.botStats ?? emptyStats
}

// A whole series is a single match. Commit history, the counter used by the
// inventory, and the new badge together, without writing to any PvP fields.
export async function saveBotMatch(match: MatchRecord, uid?: string) {
  if (!uid) {
    const updated = addMatch(await loadBotStats(), match)
    localStorage.setItem(guestKey, JSON.stringify(updated.stats))
    return updated
  }
  const profile = doc(firestore, 'users', uid)
  return runTransaction(firestore, async tx => {
    const snap = await tx.get(profile)
    const prior: BotStats = snap.data()?.botStats ?? emptyStats
    const updated = addMatch(prior, match)
    if (prior !== updated.stats) {
      tx.set(profile, {
        botStats: updated.stats,
        [`bot_${match.bot}_wins`]: updated.stats.wins[match.bot],
        ...(updated.earned ? { unlockedTags: arrayUnion(updated.earned) } : {}),
      }, { merge: true })
    }
    return updated
  })
}
