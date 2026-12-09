import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from '@/auth';

/**
 * The public website is open to everyone. Only the back-office (/admin) needs a
 * logged-in user; /login sends logged-in users straight to the back-office.
 */
export async function proxy(request: NextRequest) {
  const { nextUrl } = request;
  const isAdminRoute = nextUrl.pathname === '/admin' || nextUrl.pathname.startsWith('/admin/');
  const isAuthRoute = nextUrl.pathname === '/login';

  if (!isAdminRoute && !isAuthRoute) {
    return NextResponse.next();
  }

  const session = await auth();
  const isLoggedIn = !!session?.user;

  if (isAuthRoute) {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    return NextResponse.next();
  }

  if (!isLoggedIn) {
    const loginUrl = new URL('/login', request.url);
    if (nextUrl.pathname !== '/admin') {
      loginUrl.searchParams.set('from', nextUrl.pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Only run where auth matters; the public site never pays the auth cost.
  matcher: ['/admin/:path*', '/login'],
};
