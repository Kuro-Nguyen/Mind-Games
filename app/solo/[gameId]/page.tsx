import { SoloGame } from '@/components/solo/solo-game'

interface SoloPageProps {
  params: Promise<{ gameId: string }>
}

export default async function SoloPage({ params }: SoloPageProps) {
  const { gameId } = await params
  return <SoloGame gameId={gameId} />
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
