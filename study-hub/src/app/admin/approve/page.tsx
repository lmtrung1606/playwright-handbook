import React from 'react';
import Link from 'next/link';
import { auth } from '@/auth';
import { verifyApprovalToken } from '@/lib/mailer';
import { getUserProfile, isAdminEmail } from '@/lib/store';
import { ApproveDecisionCard } from '@/components/ApproveDecisionCard';

export const dynamic = 'force-dynamic';

export default async function AdminApprovePage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; token?: string }>;
}) {
  const params = await searchParams;
  const email = (params.email || '').trim().toLowerCase();
  const token = (params.token || '').trim();

  const session = await auth();
  const isAdminSession = Boolean(session?.user?.email && isAdminEmail(session.user.email));
  const isTokenValid = Boolean(email && token && verifyApprovalToken(email, token));

  if (!email || (!isAdminSession && !isTokenValid)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8f9fb] p-4 dark:bg-[#18191a]">
        <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 text-center dark:border-zinc-700 dark:bg-[#242526]">
          <h1 className="mb-2 text-lg font-bold">Liên kết phê duyệt không hợp lệ</h1>
          <p className="mb-5 text-sm text-gray-600 dark:text-zinc-400">
            Đường dẫn thiếu chữ ký bảo mật hợp lệ hoặc bạn chưa đăng nhập bằng tài khoản quản trị viên.
          </p>
          <Link
            href="/"
            className="inline-flex min-h-[38px] items-center justify-center rounded-md bg-[#2ead33] px-4 py-2 text-sm font-semibold text-white hover:bg-[#248f28]"
          >
            Quay về Playwright Handbook
          </Link>
        </div>
      </div>
    );
  }

  const profile = await getUserProfile(email);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8f9fb] p-4 dark:bg-[#18191a]">
      <ApproveDecisionCard
        email={email}
        name={profile?.name || email}
        note={profile?.note || ''}
        initialStatus={profile?.status || 'pending'}
        requestedAt={profile?.requestedAt || null}
        token={token}
      />
    </div>
  );
}
