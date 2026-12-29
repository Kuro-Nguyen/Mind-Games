'use client'

import { useState } from 'react'
import Link from 'next/link'
import { LogIn, RefreshCw, WifiOff } from 'lucide-react'
import { AuthModal } from '@/components/auth-modal'
import { useLanguage } from '@/components/language-provider'

const messages: Record<string, string> = {
  'Room not found.': 'Không tìm thấy phòng.',
  'This room already has two players.': 'Phòng này đã đủ hai người chơi.',
  'Match unavailable. Open the room invitation again.': 'Trận đấu không còn khả dụng. Hãy mở lại lời mời.',
  'The match needs two players.': 'Cần đủ hai người chơi để bắt đầu.',
  'Could not load your saved game.': 'Chưa tải được ván đã lưu. Hãy kiểm tra kết nối và thử lại.',
  'Could not save your game.': 'Chưa lưu được ván chơi. Hãy kiểm tra kết nối trước khi tải lại.',
}

export function ConnectionError({ message, guest = false }: { message: string; guest?: boolean }) {
  const vi = useLanguage().locale === 'vi'
  const [showLogin, setShowLogin] = useState(false)
  const Icon = guest ? LogIn : WifiOff
  return (
    <main className="grid min-h-dvh place-items-center bg-background p-5 text-foreground">
      <section className="w-full max-w-sm rounded-2xl border border-border bg-card p-7 text-center shadow-sm">
        <div className="mx-auto grid size-12 place-items-center rounded-full bg-secondary"><Icon aria-hidden /></div>
        <h1 className="mt-5 text-xl font-semibold">{guest ? (vi ? 'Đăng nhập để chơi PvP' : 'Sign in to play PvP')
          : (vi ? 'Chưa thể tiếp tục' : 'Unable to continue')}</h1>
        <p role="alert" className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {guest ? (vi ? 'Sau khi đăng nhập, bạn sẽ trở lại phòng này.' : 'Sign in to return to this room.')
            : vi ? messages[message] ?? 'Chưa đồng bộ được phòng. Kiểm tra kết nối và thử lại.' : message}
        </p>
        <button type="button" className="mt-6 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary font-medium text-primary-foreground"
          onClick={() => guest ? setShowLogin(true) : window.location.reload()}>
          {!guest && <RefreshCw size={16} />}
          {guest ? (vi ? 'Đăng nhập' : 'Sign in') : (vi ? 'Tải lại' : 'Reload')}
        </button>
        <Link href="/" className="mt-2 inline-flex min-h-11 items-center text-sm text-muted-foreground hover:underline">
          {vi ? 'Về trang chủ' : 'Return home'}
        </Link>
      </section>
      {showLogin && <AuthModal onClose={() => setShowLogin(false)} />}
    </main>
  )
}
