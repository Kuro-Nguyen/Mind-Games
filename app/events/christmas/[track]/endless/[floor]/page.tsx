import { notFound } from 'next/navigation'
import { WinterGame } from '@/components/christmas/winter-game'

export default async function Page({ params }: { params: Promise<{ track: string, floor: string }> }) {
  const { track, floor } = await params
  if ((track !== 'sleigh' && track !== 'chimney') || !/^[1-9]\d*$/.test(floor) || !Number.isSafeInteger(Number(floor))) notFound()
  return <WinterGame track={track} level={Number(floor)} endless key={track + '-endless-' + floor}/>
}
