import HexaHiveEvent from '@/components/events/bee-challenges/hexa-hive-event'

interface PageProps {
  params: Promise<{ levelId: string }>
}

export async function generateStaticParams() {
  return Array.from({ length: 30 }, (_, i) => ({ levelId: String(i + 1) }))
}

export async function generateMetadata({ params }: PageProps) {
  const { levelId } = await params
  return {
    title: `Bee Challenges — Level ${levelId} | Mind Games`,
  }
}

export default async function HexaHiveLevelPage({ params }: PageProps) {
  const { levelId } = await params
  const level = Math.max(1, Math.min(30, parseInt(levelId, 10) || 1))

  return <HexaHiveEvent startLevel={level} />
}
