'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, ShieldCheck, XCircle } from 'lucide-react';

interface ApproveDecisionCardProps {
  email: string;
  name: string;
  note: string;
  initialStatus: string;
  requestedAt: string | null;
  token: string;
}

export function ApproveDecisionCard({
  email,
  name,
  note,
  initialStatus,
  requestedAt,
  token,
}: ApproveDecisionCardProps) {
  const [status, setStatus] = useState(initialStatus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDecision = async (decision: 'approved' | 'rejected') => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, token, decision }),
      });
      if (!res.ok) {
        throw new Error('Không thể cập nhật trạng thái phê duyệt.');
      }
      setStatus(decision);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi kết nối.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="approve-decision-card"
      className="w-full max-w-lg rounded-xl border border-gray-200 bg-white p-6 shadow-xs dark:border-zinc-700 dark:bg-[#242526]"
    >
      <div className="mb-4 flex items-center gap-2 text-xs font-bold tracking-wider text-[#2ead33] uppercase dark:text-[#45ba4b]">
        <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
        <span>Playwright Handbook · Phê Duyệt Học Viên</span>
      </div>

      <h1 className="mb-1 text-xl font-bold tracking-tight">Xác nhận quyền truy cập</h1>
      <p className="mb-5 text-sm text-gray-600 dark:text-zinc-400">
        Kiểm tra thông tin tài khoản Gmail bên dưới trước khi cấp quyền học toàn bộ 42 bài.
      </p>

      <div className="mb-5 space-y-2 rounded-lg border border-gray-200/80 bg-[#f8f9fb] p-4 text-sm dark:border-zinc-700 dark:bg-[#18191a]">
        <div>
          <span className="text-gray-500 dark:text-zinc-400">Họ tên: </span>
          <strong>{name}</strong>
        </div>
        <div>
          <span className="text-gray-500 dark:text-zinc-400">Gmail: </span>
          <strong className="font-mono text-[13px]">{email}</strong>
        </div>
        <div>
          <span className="text-gray-500 dark:text-zinc-400">Lời nhắn: </span>
          <span>{note || 'Không có lời nhắn đính kèm'}</span>
        </div>
        {requestedAt ? (
          <div>
            <span className="text-gray-500 dark:text-zinc-400">Thời gian gửi: </span>
            <span className="font-mono text-xs">{new Date(requestedAt).toLocaleString('vi-VN')}</span>
          </div>
        ) : null}
        <div>
          <span className="text-gray-500 dark:text-zinc-400">Trạng thái hiện tại: </span>
          <span className="rounded border border-gray-300 bg-white px-2 py-0.5 font-mono text-xs font-semibold uppercase dark:border-zinc-600 dark:bg-zinc-800">
            {status}
          </span>
        </div>
      </div>

      {error ? (
        <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          id="confirm-approve-btn"
          disabled={loading || status === 'approved'}
          onClick={() => handleDecision('approved')}
          className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#2ead33] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#248f28] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
          <span>{status === 'approved' ? 'Đã phê duyệt thành công' : 'Xác nhận Phê duyệt'}</span>
        </button>

        <button
          type="button"
          id="confirm-reject-btn"
          disabled={loading || status === 'rejected'}
          onClick={() => handleDecision('rejected')}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
        >
          <XCircle className="h-4 w-4" strokeWidth={1.75} />
          <span>{status === 'rejected' ? 'Đã từ chối' : 'Từ chối'}</span>
        </button>
      </div>

      <div className="mt-5 border-t border-gray-200/80 pt-4 dark:border-zinc-700">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-[#2ead33] dark:text-zinc-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Mở trang chính Playwright Handbook</span>
        </Link>
      </div>
    </div>
  );
}
