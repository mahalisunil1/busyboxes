import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import {
  DEMO_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  isDemoModeEnabled,
  signDemoToken,
} from '@/lib/demo-session';

const DemoSwitchSchema = z.object({
  personaId: z.string().min(1).max(40),
});

export async function POST(request: NextRequest) {
  if (!isDemoModeEnabled()) {
    return NextResponse.json(
      { error: 'Demo persona switching is disabled in this environment.' },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = DemoSwitchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid personaId.' }, { status: 400 });
  }

  const { personaId } = parsed.data;

  try {
    const demoUser = await prisma.user.findUnique({
      where: { demoPersonaKey: personaId },
      select: { id: true, name: true, email: true, avatarUrl: true, isDemo: true },
    });

    if (!demoUser || !demoUser.isDemo) {
      return NextResponse.json(
        { error: 'Demo persona not found in database. Run prisma db seed first.' },
        { status: 404 }
      );
    }

    const token = signDemoToken(personaId);
    const response = NextResponse.json({
      authenticated: true,
      mode: 'demo',
      user: demoUser,
    });

    response.cookies.set(DEMO_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE_SECONDS,
    });
    response.cookies.delete(SESSION_COOKIE_NAME);

    return response;
  } catch {
    return NextResponse.json(
      { error: 'Database unavailable. Ensure PostgreSQL is running and migrated.' },
      { status: 503 }
    );
  }
}
