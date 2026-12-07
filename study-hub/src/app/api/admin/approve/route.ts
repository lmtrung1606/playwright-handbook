import { NextResponse } from 'next/server';
import { metric } from '@vercel/functions';
import { auth } from '@/auth';
import { sendLearnerApprovedEmail, verifyApprovalToken } from '@/lib/mailer';
import { isAdminEmail, reviewUserAccess } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const startedAt = performance.now();
  try {
    const body = await req.json();
    const targetEmail = String(body?.email || '').trim().toLowerCase();
    const decision = body?.decision as 'approved' | 'rejected' | 'revoked';
    const token = typeof body?.token === 'string' ? body.token : '';

    if (!targetEmail || !['approved', 'rejected', 'revoked'].includes(decision)) {
      return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
    }

    const session = await auth();
    const authorizedByAdminSession = Boolean(
      session?.user?.email && isAdminEmail(session.user.email),
    );
    const authorizedBySignedToken = Boolean(
      token && verifyApprovalToken(targetEmail, token),
    );

    if (!authorizedByAdminSession && !authorizedBySignedToken) {
      metric('handbook.access_reviewed', 1, { outcome: 'forbidden' });
      return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
    }

    const updated = await reviewUserAccess(targetEmail, decision);
    if (!updated) {
      return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
    }

    if (decision === 'approved') {
      const origin = new URL(req.url).origin;
      await sendLearnerApprovedEmail({ user: updated, baseUrl: origin });
    }

    metric('handbook.access_reviewed', 1, { outcome: decision });
    return NextResponse.json({ ok: true, user: updated });
  } catch {
    metric('handbook.access_reviewed', 1, { outcome: 'error' });
    return NextResponse.json({ error: 'REVIEW_FAILED' }, { status: 500 });
  } finally {
    metric('handbook.access_review_duration_ms', performance.now() - startedAt);
  }
}
