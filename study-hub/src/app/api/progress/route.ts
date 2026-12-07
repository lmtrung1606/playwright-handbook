import { NextResponse } from 'next/server';
import { metric } from '@vercel/functions';
import { auth } from '@/auth';
import {
  getOrInitUser,
  getUserProgress,
  isCloudStorageConfigured,
  saveUserProgress,
} from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }
  const profile = await getOrInitUser({
    email: session.user.email,
    name: session.user.name,
    image: session.user.image,
  });
  if (profile.status !== 'approved') {
    return NextResponse.json({ error: 'FORBIDDEN_NOT_APPROVED' }, { status: 403 });
  }
  const progress = await getUserProgress(profile.email);
  return NextResponse.json({ progress });
}

export async function PUT(req: Request) {
  const startedAt = performance.now();
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  if (!isCloudStorageConfigured()) {
    metric('handbook.progress_synced', 1, { outcome: 'unconfigured' });
    return NextResponse.json({ error: 'STORAGE_NOT_CONFIGURED' }, { status: 503 });
  }

  try {
    const profile = await getOrInitUser({
      email: session.user.email,
      name: session.user.name,
      image: session.user.image,
    });

    if (profile.status !== 'approved') {
      metric('handbook.progress_synced', 1, { outcome: 'forbidden' });
      return NextResponse.json({ error: 'FORBIDDEN_NOT_APPROVED' }, { status: 403 });
    }

    const payload = await req.json();
    const saved = await saveUserProgress(profile.email, payload);
    metric('handbook.progress_synced', 1, { outcome: 'success' });
    return NextResponse.json({ ok: true, progress: saved });
  } catch {
    metric('handbook.progress_synced', 1, { outcome: 'error' });
    return NextResponse.json({ error: 'SAVE_FAILED' }, { status: 500 });
  } finally {
    metric('handbook.progress_sync_duration_ms', performance.now() - startedAt);
  }
}
