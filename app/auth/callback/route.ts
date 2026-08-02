import { createServerSupabaseClient } from '@/supabase/server'
import { NextResponse } from 'next/server'

/**
 * OAuth + PKCE (email/password) callback handler.
 * Supabase redirects here after authentication with a `code` param.
 * We exchange it for a session and set the session cookie.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await createServerSupabaseClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // Return the user to the homepage with an error query param
  return NextResponse.redirect(`${origin}/?error=auth_callback_failed`)
}
