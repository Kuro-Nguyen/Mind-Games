import { HexaHiveMap } from '@/components/events/bee-challenges/hexa-hive-map'
import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Bee Challenges | Mind Games',
    description: 'Navigate the hexagonal maze and uncover the secrets of the hive.',
}

export default function BeeChallengesPage() {
    return <HexaHiveMap />
}