import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { isAdminEmail, listAllUsersWithProgress } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await auth();
  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    return NextResponse.json({ error: 'FORBIDDEN_ADMIN_ONLY' }, { status: 403 });
  }

  const users = await listAllUsersWithProgress();
  return NextResponse.json({ users });
}
