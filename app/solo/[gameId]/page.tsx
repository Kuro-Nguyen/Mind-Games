import { SoloGame } from '@/components/solo/solo-game'

interface SoloPageProps {
  params: Promise<{ gameId: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function SoloPage({ params, searchParams }: SoloPageProps) {
  const { gameId } = await params
  const sp = await searchParams
  const isSpooky = sp.mode === 'spooky'
  return <SoloGame gameId={gameId} isSpooky={isSpooky} />
}

export async function generateMetadata({ params }: SoloPageProps) {
  const { gameId } = await params
  const title = gameId
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
  return {
    title: `${title} — Solo Practice · Mind Games`,
  }
}
