import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake can write guard barriers that
  // are occupied by middleware and prevent user session refresh.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const url = request.nextUrl.clone()

  if (
    !user &&
    (url.pathname.startsWith('/upload') || url.pathname.startsWith('/build'))
  ) {
    // no user, redirect to login
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // If user is logged in, and they try to go to /login or /signup, redirect to /upload
  if (
    user &&
    (url.pathname === '/login' || url.pathname === '/signup')
  ) {
    url.pathname = '/upload'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
