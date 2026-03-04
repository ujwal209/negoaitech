import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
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
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  const url = request.nextUrl.clone()
  const publicPaths = ['/login', '/signup', '/forgot-password', '/verified']
  const isPublicPath = publicPaths.some(path => url.pathname.startsWith(path)) || url.pathname === '/'
  const isAuthPath = ['/login', '/signup'].includes(url.pathname)

  // 1. Not logged in
  if (!user) {
    if (!isPublicPath) {
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }
    return response
  }

  // 2. Logged in - Fetch profile for role checks
  // Note: We use the admin client logic (fetch direct) to avoid RLS issues in middleware
  // We can't use getSupabaseAdmin() here easily without potentially breaking edge runtime
  // but we can just use a separate fetch if URL/Key are available.
  // Actually, we'll just check the roles via metadata if available or a quick hit.
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_approved, onboarding_completed')
    .eq('id', user.id)
    .single()

  // 3. Auth Path Redirection (Login/Signup -> Dashboard)
  if (isAuthPath && profile) {
    if (profile.role === 'admin') {
      url.pathname = '/admin/dashboard'
    } else if (!profile.onboarding_completed) {
      url.pathname = '/onboarding'
    } else if (!profile.is_approved && profile.role !== 'customer') {
      url.pathname = '/waiting-approval'
    } else {
       switch (profile.role) {
         case 'vendor': url.pathname = '/vendor/dashboard'; break;
         case 'dealer': url.pathname = '/dealer/dashboard'; break;
         case 'customer': url.pathname = '/dashboard/customer'; break;
         default: url.pathname = '/';
       }
    }
    return NextResponse.redirect(url)
  }

  // 4. Role Protection
  if (profile) {
    // Force onboarding if not completed
    if (!profile.onboarding_completed && url.pathname !== '/onboarding' && !isPublicPath) {
      url.pathname = '/onboarding'
      return NextResponse.redirect(url)
    }

    // Force waiting approval if not approved
    if (profile.role !== 'admin' && profile.role !== 'customer' && !profile.is_approved && profile.onboarding_completed && url.pathname !== '/waiting-approval' && !isPublicPath) {
      url.pathname = '/waiting-approval'
      return NextResponse.redirect(url)
    }

    // Specific Role Prefixes
    if (url.pathname.startsWith('/admin') && profile.role !== 'admin') {
      url.pathname = '/'
      return NextResponse.redirect(url)
    }

    if (url.pathname.startsWith('/vendor') && profile.role !== 'vendor') {
      url.pathname = '/'
      return NextResponse.redirect(url)
    }

    if (url.pathname.startsWith('/dealer') && profile.role !== 'dealer') {
      url.pathname = '/'
      return NextResponse.redirect(url)
    }
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
