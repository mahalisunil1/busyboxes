import crypto from 'crypto';

export const SESSION_COOKIE_NAME = 'bb_session';
export const DEMO_COOKIE_NAME = 'bb_demo_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 14; // 14 days (Firebase max)

function getSigningSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET must be set (minimum 16 characters) in production.');
  }
  return 'busyboxes-local-dev-secret-change-me';
}

export function isDemoModeEnabled(): boolean {
  return process.env.ENABLE_DEMO_PERSONAS === 'true';
}

export function signDemoToken(personaKey: string): string {
  const exp = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const payload = Buffer.from(JSON.stringify({ personaKey, exp })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyDemoToken(token: string): { personaKey: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(providedSig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      personaKey?: string;
      exp?: number;
    };
    if (!parsed.personaKey || !parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return { personaKey: parsed.personaKey };
  } catch {
    return null;
  }
}
