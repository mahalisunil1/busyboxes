import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthProvider, CompanyMemberRole } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getAdminAuth } from '@/lib/firebase/admin';
import {
  SESSION_COOKIE_NAME,
  DEMO_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
} from '@/lib/demo-session';

const SessionRequestSchema = z.object({
  idToken: z.string().min(20),
  accountType: z.enum(['freelancer', 'employer']).optional(),
  companyName: z.string().trim().min(2).max(80).optional(),
});

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function POST(request: NextRequest) {
  const adminAuth = getAdminAuth();
  if (!adminAuth) {
    return NextResponse.json(
      {
        error:
          'Firebase Admin is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY.',
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = SessionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid authentication payload.', details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { idToken, accountType, companyName } = parsed.data;

  try {
    const decoded = await adminAuth.verifyIdToken(idToken, true);

    // Require a recent sign-in (< 5 minutes) before minting a 14-day session cookie
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (!decoded.auth_time || nowSeconds - decoded.auth_time > 5 * 60) {
      return NextResponse.json(
        { error: 'Recent sign-in required. Please sign in again.' },
        { status: 401 }
      );
    }

    const email = decoded.email;
    if (!email) {
      return NextResponse.json(
        { error: 'An email address is required on the Firebase account.' },
        { status: 400 }
      );
    }

    const signInProvider = decoded.firebase?.sign_in_provider;
    const authProvider =
      signInProvider === 'google.com' ? AuthProvider.GOOGLE : AuthProvider.PASSWORD;
    const displayName =
      decoded.name || email.split('@')[0]?.replace(/[._-]/g, ' ') || 'BusyBoxes User';
    const avatarUrl = decoded.picture || null;

    const user = await prisma.$transaction(async (tx) => {
      const existingByUid = await tx.user.findUnique({
        where: { firebaseUid: decoded.uid },
        include: { companyMemberships: true },
      });

      const existingByEmail = !existingByUid
        ? await tx.user.findUnique({
            where: { email },
            include: { companyMemberships: true },
          })
        : null;

      const target = existingByUid || existingByEmail;

      const upserted = target
        ? await tx.user.update({
            where: { id: target.id },
            data: {
              firebaseUid: decoded.uid,
              authProvider,
              emailVerified: Boolean(decoded.email_verified),
              name: target.name || displayName,
              avatarUrl: avatarUrl || target.avatarUrl,
              isDemo: false,
            },
          })
        : await tx.user.create({
            data: {
              firebaseUid: decoded.uid,
              email,
              authProvider,
              emailVerified: Boolean(decoded.email_verified),
              name: displayName,
              avatarUrl,
              isDemo: false,
            },
          });

      await tx.profile.upsert({
        where: { userId: upserted.id },
        update: {},
        create: {
          userId: upserted.id,
          title: accountType === 'employer' ? 'Talent & Hiring Lead' : 'Software Specialist',
          profileCompleteness: 60,
        },
      });

      if (
        accountType === 'employer' &&
        (!target || target.companyMemberships.length === 0)
      ) {
        const baseName = companyName || `${displayName.split(' ')[0]}'s Team`;
        const slug = `${slugify(baseName)}-${upserted.id.slice(-5)}`;
        const company = await tx.company.create({
          data: {
            name: baseName,
            slug,
            verified: false,
          },
        });
        await tx.companyMember.create({
          data: {
            companyId: company.id,
            userId: upserted.id,
            memberRole: CompanyMemberRole.OWNER,
          },
        });
      }

      return upserted;
    });

    const sessionCookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn: SESSION_MAX_AGE_SECONDS * 1000,
    });

    const response = NextResponse.json({
      authenticated: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatarUrl: user.avatarUrl,
      },
    });

    response.cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE_SECONDS,
    });
    response.cookies.delete(DEMO_COOKIE_NAME);

    return response;
  } catch (error) {
    console.error('Firebase session exchange failed:', error);
    return NextResponse.json(
      { error: 'Unable to verify Firebase credentials.' },
      { status: 401 }
    );
  }
}
