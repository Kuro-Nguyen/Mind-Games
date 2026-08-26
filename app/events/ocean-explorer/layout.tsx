import React from 'react'

export default function OceanExplorerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    // Force dark mode context and deep ocean background
    <div className="dark bg-[#0a192f] text-slate-100 min-h-screen font-sans selection:bg-cyan-900/50">
      {children}
    </div>
  )
}
