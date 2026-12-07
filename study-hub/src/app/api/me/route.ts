import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import {
  countPendingRequests,
  getOrInitUser,
  getUserProgress,
  isCloudStorageConfigured,
} from '@/lib/store';
import type { MeApiResponse } from '@/types/study';

export const dynamic = 'force-dynamic';

export async function GET() {
  let session = null;
  try {
    session = await auth();
  } catch {
    session = null;
  }
  const storageConfigured = isCloudStorageConfigured();
  const oauthConfigured = Boolean(
    (process.env.AUTH_GOOGLE_ID || process.env.GOOGLE_CLIENT_ID || '').trim() &&
      (process.env.AUTH_GOOGLE_SECRET || process.env.GOOGLE_CLIENT_SECRET || '').trim(),
  );

  if (!session?.user?.email) {
    const guestRes: MeApiResponse = {
      authenticated: false,
      storageConfigured,
      oauthConfigured,
      user: null,
      progress: null,
      pendingAdminCount: 0,
    };
    return NextResponse.json(guestRes);
  }

  const profile = await getOrInitUser({
    email: session.user.email,
    name: session.user.name,
    image: session.user.image,
  });

  const canReadProgress = profile.status === 'approved' && storageConfigured;
  const [progress, pendingAdminCount] = await Promise.all([
    canReadProgress ? getUserProgress(profile.email) : Promise.resolve(null),
    profile.role === 'admin' ? countPendingRequests() : Promise.resolve(0),
  ]);

  const body: MeApiResponse = {
    authenticated: true,
    storageConfigured,
    oauthConfigured,
    user: {
      email: profile.email,
      name: profile.name,
      image: profile.image,
      role: profile.role,
      status: profile.status,
      note: profile.note,
      requestedAt: profile.requestedAt,
    },
    progress,
    pendingAdminCount,
  };

  return NextResponse.json(body);
}
