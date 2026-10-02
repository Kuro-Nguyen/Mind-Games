import { HalloweenHub } from '@/components/events/halloween/halloween-hub'
// FIXED: Sử dụng đúng component SiteNavbar của dự án
import { SiteNavbar } from '@/components/site-navbar' 
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Halloween Event | Mind Games',
  description: 'Spooky mode activated. Play and collect exclusive tags.',
}

export default function HalloweenPage() {
  return (
    <div className="dark min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* FIXED: Gọi SiteNavbar thay vì Header */}
      <SiteNavbar /> 
      <div className="flex-1">
        <HalloweenHub />
      </div>
    </div>
  )
}