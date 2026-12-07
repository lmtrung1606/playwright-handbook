import { NextResponse } from 'next/server';
import { metric } from '@vercel/functions';
import { auth } from '@/auth';
import { sendAccessRequestNotification } from '@/lib/mailer';
import { isCloudStorageConfigured, submitAccessRequest } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const startedAt = performance.now();
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  if (!isCloudStorageConfigured()) {
    metric('handbook.access_request', 1, { outcome: 'unconfigured' });
    return NextResponse.json({ error: 'STORAGE_NOT_CONFIGURED' }, { status: 503 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const note = typeof body?.note === 'string' ? body.note : '';

    const { profile, shouldSendEmail } = await submitAccessRequest(
      session.user.email,
      note,
      {
        name: session.user.name,
        image: session.user.image,
      },
    );

    const origin = new URL(req.url).origin;
    let emailDelivered = false;
    let emailChannel = 'skipped_cooldown';

    if (shouldSendEmail && profile.status === 'pending') {
      try {
        const mailRes = await sendAccessRequestNotification({
          user: profile,
          baseUrl: origin,
        });
        emailDelivered = mailRes.delivered;
        emailChannel = mailRes.channel;
      } catch {
        emailChannel = 'send_error';
      }
    }

    metric('handbook.access_request', 1, {
      outcome: shouldSendEmail ? 'submitted' : 'deduplicated',
    });

    return NextResponse.json({
      ok: true,
      user: {
        email: profile.email,
        name: profile.name,
        image: profile.image,
        role: profile.role,
        status: profile.status,
        note: profile.note,
        requestedAt: profile.requestedAt,
      },
      emailDelivered,
      emailChannel,
    });
  } catch {
    metric('handbook.access_request', 1, { outcome: 'error' });
    return NextResponse.json({ error: 'REQUEST_FAILED' }, { status: 500 });
  } finally {
    metric('handbook.access_request_duration_ms', performance.now() - startedAt);
  }
}
