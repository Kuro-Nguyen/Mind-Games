import { toast } from 'sonner'
import { recordMatchResult, type MatchData } from './user-stats'

export async function saveWithRetry(write: () => Promise<unknown>) {
  try {
    await write()
  } catch {
    const vi = typeof window !== 'undefined' && window.localStorage.getItem('app_language') === 'vi'
    toast.error(vi ? 'Chưa lưu được tiến độ. Hãy kiểm tra kết nối.' : 'Progress was not saved. Check your connection.', {
      duration: Infinity,
      action: {
        label: vi ? 'Thử lại' : 'Retry',
        onClick: () => { void saveWithRetry(write) },
      },
    })
  }
}

export function saveResult(uid: string, match: MatchData) {
  return saveWithRetry(() => recordMatchResult(uid, match))
}
