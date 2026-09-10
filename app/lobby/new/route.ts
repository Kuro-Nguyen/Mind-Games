import { redirect } from 'next/navigation'
import { randomBytes } from 'crypto'

function generateRoomCode(length = 6): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  const bytes = randomBytes(length)
  return Array.from(bytes, (b) => chars[b % chars.length]).join('')
}

export async function GET() {
  const roomCode = generateRoomCode()
  redirect(`/lobby/${roomCode}`)
}
