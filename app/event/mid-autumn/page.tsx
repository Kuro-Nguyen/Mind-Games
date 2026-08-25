'use client'

import { MidAutumnEvent } from '@/components/events/mid-autumn-event'
import { useLanguage } from '@/components/language-provider'

import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default function MidAutumnPage() {
  const { t } = useLanguage()

  return (
    <main className="container mx-auto py-12 flex flex-col items-center min-h-screen bg-orange-50/20">
      <div className="w-full max-w-2xl mb-4">
        <Link className="inline-flex items-center text-amber-700 hover:text-amber-900 font-medium transition-colors" href="/">
          <ChevronLeft className="w-5 h-5 mr-1"/>
          Trở về trang chính
        </Link>
      </div>
      <h1 className="text-4xl font-bold mb-4 text-amber-700">{t('event.midAutumn.title')}</h1>
      <p className="mb-10 text-muted-foreground text-center max-w-lg">
        {t('event.midAutumn.description')}
      </p>
      <div className="w-full max-w-2xl bg-white p-6 rounded-2xl shadow-lg border border-amber-100">
        <MidAutumnEvent />
      </div>
    </main>
  )
}
