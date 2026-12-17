import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getAdminAuth } from '@/lib/firebase/admin';
import { SESSION_COOKIE_NAME, DEMO_COOKIE_NAME } from '@/lib/demo-session';

export async function POST() {
  const cookieStore = await cookies();
  const firebaseCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (firebaseCookie) {
    const adminAuth = getAdminAuth();
    if (adminAuth) {
      try {
        const decoded = await adminAuth.verifySessionCookie(firebaseCookie);
        await adminAuth.revokeRefreshTokens(decoded.sub);
      } catch {
        // Ignore invalid/expired cookie on logout
      }
    }
  }

  const response = NextResponse.json({ success: true });
  response.cookies.delete(SESSION_COOKIE_NAME);
  response.cookies.delete(DEMO_COOKIE_NAME);
  return response;
}
