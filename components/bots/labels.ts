import { useLanguage } from '@/components/language-provider'
import type { Settings } from '@/lib/bots/roster'
import type { Tick } from '@/lib/bots/round'

export function useLabels() {
  const vi = useLanguage().locale === 'vi'
  const rank = vi ? { easy: 'Dễ', medium: 'Bình thường', hard: 'Khó', extreme: 'Siêu khó' }
    : { easy: 'Easy', medium: 'Normal', hard: 'Hard', extreme: 'Very hard' }
  const difficulty = (d: Settings['difficulty']) => vi ? { Easy: 'Dễ', Medium: 'Vừa', Hard: 'Khó', Extreme: 'Cực khó' }[d] : d
  const result = vi ? { win: 'Thắng', loss: 'Thua', draw: 'Hòa' } : { win: 'Win', loss: 'Loss', draw: 'Draw' }
  const status: Record<Tick['action'], string> = vi ? {
    flip: 'Đang lật ô', fold: 'Đang gấp giấy', twiddle: 'Đang xoay ô',
    'grid-shift': 'Đang trượt dãy', untangle: 'Đang gỡ nút',
    play: 'Đang giải', mine: 'Trúng mìn · 5s', miss: 'Lật sai cặp', match: 'Đã ghép cặp', turn: 'Đang xoay ống',
    walk: 'Đang dò đường', flag: 'Đánh dấu mìn', think: 'Đang suy nghĩ', revise: 'Đang kiểm tra lại',
  } : {
    flip: 'Flipping tiles', fold: 'Folding paper', twiddle: 'Rotating tiles',
    'grid-shift': 'Shifting lines', untangle: 'Untangling knots',
    play: 'Solving', mine: 'Mine hit · 5s', miss: 'Missed pair', match: 'Pair found', turn: 'Rotating pipes',
    walk: 'Exploring', flag: 'Flagging mines', think: 'Thinking', revise: 'Double-checking',
  }
  return { vi, rank, difficulty, result, status }
}

export function clock(seconds: number) {
  return [Math.floor(seconds / 60), Math.floor(seconds % 60)].map(n => String(n).padStart(2, '0')).join(':')
}
