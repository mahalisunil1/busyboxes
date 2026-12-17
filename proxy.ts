import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, DEMO_COOKIE_NAME } from '@/lib/demo-session';

const PROTECTED_PREFIXES = ['/dashboard', '/messages', '/saved'];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const hasFirebaseSession = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  const demoAllowed = process.env.ENABLE_DEMO_PERSONAS === 'true';
  const hasDemoSession =
    demoAllowed && Boolean(request.cookies.get(DEMO_COOKIE_NAME)?.value);

  // When running in unconfigured local preview without Postgres/Firebase,
  // allow AppContext client demo fallback unless a real auth backend is active.
  const requireServerAuth =
    Boolean(process.env.DATABASE_URL) &&
    (Boolean(process.env.FIREBASE_PROJECT_ID) || demoAllowed);

  if (requireServerAuth && !hasFirebaseSession && !hasDemoSession) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/messages/:path*', '/saved/:path*'],
};
