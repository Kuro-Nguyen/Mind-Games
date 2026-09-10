'use client'

import { useParams } from 'next/navigation'
import { OceanBoard } from '@/components/events/ocean/ocean-board'
import { OCEAN_LEVELS } from '@/lib/ocean-explorer-levels'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function OceanLevelPage() {
  const params = useParams()
  const levelId = parseInt(params.levelId as string, 10)
  
  const config = OCEAN_LEVELS.find(l => l.level === levelId)

  if (!config) {
    return <div className="p-8 text-center text-red-400">Level not found</div>
  }

  return (
    <div className="container mx-auto px-4 py-8 flex flex-col items-center">
      <div className="w-full max-w-2xl flex items-center mb-8">
        <Link href="/events/ocean-explorer" className="flex items-center text-cyan-400 hover:text-cyan-300 transition-colors">
          <ArrowLeft className="mr-2 size-5" />
          Back to Map
        </Link>
        <h1 className="flex-1 text-3xl font-bold text-cyan-400 text-center pr-24 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)] uppercase tracking-widest">
          Depth {levelId}
        </h1>
      </div>
      <OceanBoard levelConfig={config} />
    </div>
  )
}
