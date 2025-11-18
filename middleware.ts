import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Paths that don't require authentication
const publicPaths = [
  '/',
  '/login',
  '/signup',
  '/auth/callback',
  '/api/auth/*',
];

// Paths that should be accessible to unauthenticated users
const isPublicPath = (path: string) => {
  return publicPaths.some(publicPath => {
    if (publicPath.endsWith('*')) {
      return path.startsWith(publicPath.slice(0, -1));
    }
    return path === publicPath;
  });
};

export async function middleware(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const path = request.nextUrl.pathname;
  
  // Skip middleware for public paths and static files
  if (isPublicPath(path) || 
      path.startsWith('/_next/') || 
      path.includes('.')) {
    return NextResponse.next();
  }

  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req: request, res });
  
  // Get the session
  const { data: { session } } = await supabase.auth.getSession();
  
  // If there's no session and the path is not public, redirect to login
  if (!session && !isPublicPath(path)) {
    const redirectUrl = new URL('/login', request.url);
    redirectUrl.searchParams.set('redirectedFrom', path);
    return NextResponse.redirect(redirectUrl);
  }
  
  // If there is a session and the user is on the login/signup page, redirect to dashboard
  if (session && (path === '/login' || path === '/signup')) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
  
  return res;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - auth/* (handled by Supabase)
     * - api/auth/* (authentication API routes)
     */
    '/((?!_next/static|_next/image|favicon.ico|auth/|api/auth/).*)',
  ],
};
