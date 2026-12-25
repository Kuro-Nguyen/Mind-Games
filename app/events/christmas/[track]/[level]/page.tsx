import { notFound } from 'next/navigation'
import { WinterGame } from '@/components/christmas/winter-game'
import { tracks, totals } from '@/lib/christmas/progress'

export function generateStaticParams() {
  return tracks.flatMap(track => Array.from({ length: totals[track] }, (_, i) => ({ track, level: String(i + 1) })))
}

export default async function Page({ params }: { params: Promise<{ track: string, level: string }> }) {
  const { track, level } = await params
  if ((track !== 'sleigh' && track !== 'chimney') || !/^[1-9]\d*$/.test(level) || Number(level) > totals[track]) notFound()
  return <WinterGame track={track} level={Number(level)} key={track + level}/>
}
