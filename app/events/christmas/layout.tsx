import type { ReactNode } from 'react'
import { WinterProvider } from '@/components/christmas/winter-provider'
import './winter.css'

export const metadata = { title: 'Christmas Eve | Mind Games' }

export default function Layout({ children }: { children: ReactNode }) {
  return <WinterProvider>{children}</WinterProvider>
}
