import { randomUUID } from 'node:crypto'
import { put, del } from '@vercel/blob'
import sharp from 'sharp'

export const runtime = 'nodejs'
export const preferredRegion = 'sin1'

const MAX_BYTES = 1024 * 1024
const recentUploads = new Map<string, number>()

function error(status: number, code: string) {
  return Response.json({ error: code }, { status })
}

// Firebase validates the ID token against this project's API key. The client
// never chooses a user ID, a storage path or a token for the Blob store.
async function authenticatedUser(request: Request) {
  const token = request.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  if (!token) return error(401, 'unauthorized')
  const key = process.env.NEXT_PUBLIC_FIREBASE_API_KEY
  if (!key) return error(503, 'auth-unavailable')

  try {
    const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: token }),
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
    if (response.status === 400 || response.status === 401) return error(401, 'unauthorized')
    if (!response.ok) return error(503, 'auth-unavailable')
    const account = (await response.json()).users?.[0]
    const uid = account?.localId
    if (typeof uid !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(uid) || account.disabled) {
      return error(401, 'unauthorized')
    }
    return { uid, photoURL: account.photoUrl as string | undefined }
  } catch {
    return error(503, 'auth-unavailable')
  }
}

export async function POST(request: Request) {
  const account = await authenticatedUser(request)
  if (account instanceof Response) return account
  if (!['image/jpeg', 'image/webp', 'image/png'].includes(request.headers.get('content-type') ?? '')) {
    return error(415, 'invalid-image')
  }
  if (Number(request.headers.get('content-length')) > MAX_BYTES) return error(413, 'too-large')

  // Limit rapid retries on this function instance, including duplicate taps.
  const now = Date.now()
  for (const [id, expiry] of recentUploads) {
    if (expiry <= now) recentUploads.delete(id)
  }
  if (recentUploads.has(account.uid)) return error(429, 'rate-limit')

  let data: Buffer
  try {
    const bytes = await request.arrayBuffer()
    if (bytes.byteLength > MAX_BYTES) return error(413, 'too-large')
    const image = sharp(Buffer.from(bytes), { limitInputPixels: 4096 * 4096, failOn: 'warning' })
    const { format, pages } = await image.metadata()
    if (!['jpeg', 'png', 'webp'].includes(format ?? '') || (pages ?? 1) > 1) {
      return error(415, 'invalid-image')
    }
    // Always re-encode untrusted bytes and strip metadata, including GPS.
    data = await image.rotate().resize(256, 256, { fit: 'cover' }).webp({ quality: 82 }).toBuffer()
  } catch {
    return error(415, 'invalid-image')
  }

  recentUploads.set(account.uid, Date.now() + 5000)
  try {
    const blob = await put(`avatars/${account.uid}/${randomUUID()}.webp`, data, {
      access: 'public',
      contentType: 'image/webp',
      addRandomSuffix: false,
    })
    return Response.json({ url: blob.url })
  } catch {
    recentUploads.delete(account.uid)
    return error(503, 'upload-unavailable')
  }
}

export async function DELETE(request: Request) {
  const account = await authenticatedUser(request)
  if (account instanceof Response) return account
  const id = new URL(request.url).searchParams.get('id')
  if (!id || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id)) {
    return error(400, 'invalid-id')
  }
  const path = `avatars/${account.uid}/${id}.webp`
  if (account.photoURL?.split(/[?#]/)[0].endsWith('/' + path)) return error(409, 'in-use')
  try {
    await del(path)
    return new Response(null, { status: 204 })
  } catch {
    return error(503, 'delete-unavailable')
  }
}
