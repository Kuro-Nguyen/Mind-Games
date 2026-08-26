import { LevelMap } from '@/components/events/ocean/level-map'

export default function OceanExplorerPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-cyan-400 mb-8 text-center drop-shadow-[0_0_10px_rgba(34,211,238,0.5)] tracking-widest uppercase">
        Ocean Explorer
      </h1>
      <LevelMap />
    </div>
  )
}
