import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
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

  // Refresh session if expired - required for Server Components
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname

  // Protect auth routes - redirect if already authenticated
  if (pathname.startsWith('/auth/reset-password') && !user) {
    return NextResponse.redirect(new URL('/learn', request.url))
  }

  // Protect admin routes - check authentication and admin status
  if (pathname.startsWith('/admin')) {
    if (!user) {
      // Not authenticated - allow through (admin page will show sign in prompt)
      return supabaseResponse
    }

    // NOTE: We cannot check admin status in middleware because:
    // 1. Middleware runs in Edge runtime without access to SUPABASE_SERVICE_ROLE_KEY
    // 2. The admin_users table has RLS policies that block access from anon key
    // 3. Admin check is handled by the admin layout component and API routes
    // Just allow authenticated users through - the admin layout will verify privileges
    return supabaseResponse
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
