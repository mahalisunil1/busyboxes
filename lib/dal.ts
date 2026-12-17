import { cache } from 'react';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { getAdminAuth } from '@/lib/firebase/admin';
import {
  SESSION_COOKIE_NAME,
  DEMO_COOKIE_NAME,
  isDemoModeEnabled,
  verifyDemoToken,
} from '@/lib/demo-session';

export interface AuthenticatedSession {
  user: {
    id: string;
    firebaseUid: string | null;
    email: string;
    name: string;
    avatarUrl: string | null;
    isDemo: boolean;
    demoPersonaKey: string | null;
  };
  profile: {
    phone: string;
    title: string;
    location: string;
    bio: string;
    yearsExperience: number;
    skills: string[];
    portfolioUrl: string;
    githubUrl: string;
    resumeFileName: string;
    resumeFileSize: string;
    profileCompleteness: number;
  } | null;
  companyMemberships: Array<{
    companyId: string;
    companyName: string;
    companySlug: string;
    memberRole: string;
  }>;
}

async function loadUserSessionByWhere(where: { firebaseUid: string } | { demoPersonaKey: string }) {
  try {
    const record = await prisma.user.findUnique({
      where,
      include: {
        profile: true,
        companyMemberships: {
          include: {
            company: {
              select: { id: true, name: true, slug: true },
            },
          },
        },
      },
    });

    if (!record) return null;

    return {
      user: {
        id: record.id,
        firebaseUid: record.firebaseUid,
        email: record.email,
        name: record.name,
        avatarUrl: record.avatarUrl,
        isDemo: record.isDemo,
        demoPersonaKey: record.demoPersonaKey,
      },
      profile: record.profile
        ? {
            phone: record.profile.phone,
            title: record.profile.title,
            location: record.profile.location,
            bio: record.profile.bio,
            yearsExperience: record.profile.yearsExperience,
            skills: record.profile.skills,
            portfolioUrl: record.profile.portfolioUrl,
            githubUrl: record.profile.githubUrl,
            resumeFileName: record.profile.resumeFileName,
            resumeFileSize: record.profile.resumeFileSize,
            profileCompleteness: record.profile.profileCompleteness,
          }
        : null,
      companyMemberships: record.companyMemberships.map((m) => ({
        companyId: m.company.id,
        companyName: m.company.name,
        companySlug: m.company.slug,
        memberRole: m.memberRole,
      })),
    } satisfies AuthenticatedSession;
  } catch {
    return null;
  }
}

export const getCurrentSession = cache(async (): Promise<AuthenticatedSession | null> => {
  const cookieStore = await cookies();
  const firebaseCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (firebaseCookie) {
    const adminAuth = getAdminAuth();
    if (adminAuth) {
      try {
        const decoded = await adminAuth.verifySessionCookie(firebaseCookie, true);
        const session = await loadUserSessionByWhere({ firebaseUid: decoded.uid });
        if (session) return session;
      } catch {
        // Expired or revoked Firebase session cookie
      }
    }
  }

  if (isDemoModeEnabled()) {
    const demoCookie = cookieStore.get(DEMO_COOKIE_NAME)?.value;
    if (demoCookie) {
      const verified = verifyDemoToken(demoCookie);
      if (verified) {
        const session = await loadUserSessionByWhere({
          demoPersonaKey: verified.personaKey,
        });
        if (session?.user.isDemo) return session;
      }
    }
  }

  return null;
});

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function requireUser(): Promise<AuthenticatedSession> {
  const session = await getCurrentSession();
  if (!session) {
    throw new AuthError('Authentication required.', 401);
  }
  return session;
}

export async function requireCompanyMember(companyId: string): Promise<AuthenticatedSession> {
  const session = await requireUser();
  const hasMembership = session.companyMemberships.some((m) => m.companyId === companyId);
  if (!hasMembership) {
    throw new AuthError('You do not have recruiter permissions for this company.', 403);
  }
  return session;
}
