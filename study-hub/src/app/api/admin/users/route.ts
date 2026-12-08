import { NextResponse } from 'next/server';
import { metric } from '@vercel/functions';
import { auth } from '@/auth';
import {
  deleteUserCompletely,
  isAdminEmail,
  listAllUsersWithProgress,
} from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await auth();
  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    return NextResponse.json({ error: 'FORBIDDEN_ADMIN_ONLY' }, { status: 403 });
  }

  const users = await listAllUsersWithProgress();
  return NextResponse.json({ users });
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    metric('handbook.admin_user_deleted', 1, { outcome: 'forbidden' });
    return NextResponse.json({ error: 'FORBIDDEN_ADMIN_ONLY' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const targetEmail = String(body?.email || '').trim().toLowerCase();

    if (!targetEmail || isAdminEmail(targetEmail)) {
      return NextResponse.json({ error: 'CANNOT_DELETE_ADMIN' }, { status: 400 });
    }

    const deleted = await deleteUserCompletely(targetEmail);
    if (!deleted) {
      return NextResponse.json({ error: 'DELETE_FAILED' }, { status: 400 });
    }

    metric('handbook.admin_user_deleted', 1, { outcome: 'success' });
    return NextResponse.json({ ok: true, deletedEmail: targetEmail });
  } catch {
    metric('handbook.admin_user_deleted', 1, { outcome: 'error' });
    return NextResponse.json({ error: 'DELETE_FAILED' }, { status: 500 });
  }
}
