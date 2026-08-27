"use client"
import { useState } from 'react'
import { LevelMap } from '@/components/events/ocean/level-map'
import { BubblesBackground } from '@/components/events/ocean/bubbles-background'
import { OceanTutorial } from '@/components/events/ocean/ocean-tutorial'
import { HelpCircle } from 'lucide-react'

export default function OceanExplorerPage() {
  const [showTutorial, setShowTutorial] = useState(false);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* 1. Background Image */}
      <div
        className="fixed inset-0 z-[-20] bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/ocean-bg.jpg')" }}
      />

      {/* 2. Dark Overlay for readability */}
      <div className="fixed inset-0 z-[-10] bg-[#020617]/70 backdrop-blur-[2px]" />

      {/* 3. Ambient Bubbles */}
      <BubblesBackground />

      {/* 4. Main Interactive Content */}
      <div className="relative z-10 container mx-auto px-4 py-8 h-full flex flex-col">
        <div className="relative mb-8 mt-4 flex flex-col items-center">
          <h1 className="text-4xl font-bold text-cyan-400 text-center drop-shadow-[0_0_15px_rgba(34,211,238,0.8)] tracking-widest uppercase">
            Ocean Explorer
          </h1>
          <button 
            onClick={() => setShowTutorial(true)}
            className="mt-4 flex items-center gap-2 text-cyan-400/80 hover:text-cyan-300 transition-colors text-sm font-medium border border-cyan-500/30 rounded-full px-4 py-1.5 hover:bg-cyan-950/50"
          >
            <HelpCircle className="w-4 h-4" />
            How to Play
          </button>
        </div>
        
        <div className="flex-1 w-full flex justify-center items-center">
          <LevelMap />
        </div>
      </div>

      {showTutorial && <OceanTutorial onClose={() => setShowTutorial(false)} />}
    </div>
  )
}
