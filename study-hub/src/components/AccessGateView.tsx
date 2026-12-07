'use client';

import React, { useState } from 'react';
import { signIn, signOut } from 'next-auth/react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Lock,
  LogOut,
  RefreshCw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import type { AccessStatus } from '@/types/study';

interface AccessGateViewProps {
  lockedLabel: string;
  accessStatus: AccessStatus;
  userEmail?: string | null;
  userName?: string | null;
  existingNote?: string;
  requestedAt?: string | null;
  oauthConfigured: boolean;
  onBackToPreviewC01: () => void;
  onRefreshSession: () => Promise<void>;
}

const GOOGLE_ICON = (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

export function AccessGateView({
  lockedLabel,
  accessStatus,
  userEmail,
  userName,
  existingNote = '',
  requestedAt,
  oauthConfigured,
  onBackToPreviewC01,
  onRefreshSession,
}: AccessGateViewProps) {
  const [note, setNote] = useState(existingNote);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [feedback, setFeedback] = useState('');

  const handleRequestAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback('');
    try {
      const res = await fetch('/api/access/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note }),
      });
      if (!res.ok) {
        throw new Error('Không thể gửi yêu cầu lúc này. Vui lòng thử lại sau ít phút.');
      }
      await onRefreshSession();
      setFeedback('Đã gửi yêu cầu phê duyệt tới Admin.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Lỗi kết nối máy chủ.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckStatus = async () => {
    setRefreshing(true);
    setFeedback('');
    try {
      await onRefreshSession();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div
      id="access-gate-view"
      className="mx-auto flex w-full max-w-[640px] flex-col px-4 pt-8 pb-28 sm:px-6 lg:pt-14"
    >
      <div className="rounded-xl border border-gray-200 bg-white p-6 sm:p-8 dark:border-zinc-700 dark:bg-[#242526]">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Nội dung dành cho học viên đã phê duyệt</span>
        </div>

        <h1 className="mb-2 text-xl leading-snug font-bold tracking-tight sm:text-2xl">
          Mở khóa {lockedLabel} &amp; Lưu tiến trình theo Gmail
        </h1>

        <p className="mb-6 text-sm leading-relaxed text-gray-600 dark:text-zinc-400">
          Bài <strong>C01</strong> được mở công khai để xem thử. Để học tiếp toàn bộ <strong>42 bài chuyên sâu</strong>,
          luyện <strong>Flashcards</strong>, <strong>Quiz Soi Bug</strong>, tra cứu <strong>Cheat Sheet</strong> và lưu
          tiến trình hoàn thành trên mọi thiết bị, vui lòng đăng nhập bằng Google và gửi yêu cầu phê duyệt tới Admin.
        </p>

        {accessStatus === 'guest' ? (
          <div className="space-y-4">
            <button
              type="button"
              id="google-signin-btn"
              onClick={() => {
                if (!oauthConfigured) {
                  setFeedback(
                    'Cổng Google OAuth đang chờ cấu hình biến môi trường AUTH_GOOGLE_ID & AUTH_GOOGLE_SECRET trên hệ thống.',
                  );
                  return;
                }
                void signIn('google', { callbackUrl: '/' });
              }}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2.5 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 transition-colors hover:border-gray-400 hover:bg-gray-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-gray-100 dark:hover:bg-zinc-700"
            >
              {GOOGLE_ICON}
              <span>Tiếp tục với tài khoản Google</span>
            </button>

            <div className="grid grid-cols-1 gap-2 rounded-lg border border-gray-200/80 bg-[#f8f9fb] p-3.5 text-xs text-gray-600 sm:grid-cols-2 dark:border-zinc-700 dark:bg-[#18191a] dark:text-zinc-400">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2ead33]" strokeWidth={2} />
                <span>Lưu bài đã hoàn thành &amp; ghi chú riêng theo Gmail</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2ead33]" strokeWidth={2} />
                <span>Đồng bộ liền mạch giữa máy tính và điện thoại</span>
              </div>
            </div>
          </div>
        ) : null}

        {accessStatus === 'unrequested' ? (
          <form onSubmit={handleRequestAccess} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-200/80 bg-[#f8f9fb] px-3.5 py-2.5 text-xs dark:border-zinc-700 dark:bg-[#18191a]">
              <div>
                <span className="text-gray-500 dark:text-zinc-400">Đang đăng nhập: </span>
                <strong className="font-mono text-gray-900 dark:text-gray-100">
                  {userName ? `${userName} (${userEmail})` : userEmail}
                </strong>
              </div>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: '/' })}
                className="inline-flex items-center gap-1 font-medium text-gray-500 hover:text-rose-600 dark:text-zinc-400"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Đổi Gmail</span>
              </button>
            </div>

            <div>
              <label
                htmlFor="access-request-note"
                className="mb-1.5 block text-xs font-semibold text-gray-700 dark:text-zinc-300"
              >
                Lời nhắn ngắn gửi Admin để dễ nhận diện (tùy chọn)
              </label>
              <textarea
                id="access-request-note"
                rows={2}
                maxLength={200}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ví dụ: Mình là Nam nhóm QA xin quyền vào học lộ trình Playwright..."
                className="w-full rounded-lg border border-gray-200 bg-[#f8f9fb] p-3 text-sm outline-none focus:border-[#2ead33] dark:border-zinc-700 dark:bg-[#18191a]"
              />
            </div>

            <button
              type="submit"
              id="submit-access-request-btn"
              disabled={submitting}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#2ead33] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#248f28] disabled:opacity-60"
            >
              <Send className="h-4 w-4" strokeWidth={1.75} />
              <span>{submitting ? 'Đang gửi yêu cầu...' : 'Gửi yêu cầu phê duyệt tới Admin'}</span>
            </button>
          </form>
        ) : null}

        {accessStatus === 'pending' ? (
          <div id="pending-approval-box" className="space-y-4">
            <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              <div className="mb-1.5 flex items-center gap-2 font-bold">
                <Clock className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" strokeWidth={1.75} />
                <span>Yêu cầu của bạn đang chờ Admin phê duyệt</span>
              </div>
              <p className="text-xs leading-relaxed text-amber-900/85 dark:text-amber-200/85">
                Hệ thống đã gửi thông báo tới hộp thư của Admin cho tài khoản{' '}
                <strong className="font-mono">{userEmail}</strong>
                {requestedAt ? ` lúc ${new Date(requestedAt).toLocaleString('vi-VN')}` : ''}. Ngay khi Admin xác nhận,
                bạn bấm nút bên dưới là vào học được ngay.
              </p>
              {existingNote ? (
                <div className="mt-2 border-t border-amber-200/70 pt-2 text-xs dark:border-amber-500/20">
                  <strong>Lời nhắn đã gửi:</strong> {existingNote}
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                id="refresh-approval-status-btn"
                onClick={handleCheckStatus}
                disabled={refreshing}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#2ead33] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#248f28] disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} strokeWidth={1.75} />
                <span>{refreshing ? 'Đang kiểm tra...' : 'Kiểm tra lại trạng thái duyệt'}</span>
              </button>

              <button
                type="button"
                onClick={() => signOut({ callbackUrl: '/' })}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Đăng xuất</span>
              </button>
            </div>
          </div>
        ) : null}

        {accessStatus === 'rejected' || accessStatus === 'revoked' ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-4 text-sm text-rose-950 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
              <div className="mb-1 flex items-center gap-2 font-bold">
                <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" strokeWidth={1.75} />
                <span>Tài khoản hiện chưa được cấp quyền truy cập</span>
              </div>
              <p className="text-xs leading-relaxed">
                Tài khoản <strong className="font-mono">{userEmail}</strong> đã bị từ chối hoặc tạm thu hồi quyền truy
                cập. Vui lòng liên hệ trực tiếp Admin nếu bạn cần cấp lại quyền học.
              </p>
            </div>

            <button
              type="button"
              onClick={() => signOut({ callbackUrl: '/' })}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Đăng xuất tài khoản</span>
            </button>
          </div>
        ) : null}

        {feedback ? (
          <p className="mt-3 text-xs font-medium text-[#2ead33] dark:text-[#45ba4b]">{feedback}</p>
        ) : null}

        <div className="mt-6 border-t border-gray-200/80 pt-4 dark:border-zinc-700">
          <button
            type="button"
            id="back-to-c01-preview-btn"
            onClick={onBackToPreviewC01}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 transition-colors hover:text-[#2ead33] dark:text-zinc-400 dark:hover:text-[#45ba4b]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Quay lại đọc bài xem thử C01</span>
          </button>
        </div>
      </div>
    </div>
  );
}
