import { NextResponse } from 'next/server';
import { getCurrentSession } from '@/lib/dal';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  }

  let availableBalanceCents = 0;
  try {
    const ledger = await prisma.escrowLedger.aggregate({
      where: { userId: session.user.id, status: 'AVAILABLE' },
      _sum: { amountCents: true },
    });
    availableBalanceCents = ledger._sum.amountCents ?? 0;
  } catch {
    availableBalanceCents = 0;
  }

  return NextResponse.json({
    authenticated: true,
    ...session,
    availableBalanceCents,
  });
}
