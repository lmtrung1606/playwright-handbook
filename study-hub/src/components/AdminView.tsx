'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldBan,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import type { AdminUserSummary } from '@/types/study';

interface AdminViewProps {
  totalLessons: number;
  adminCodeMasteredIds: string[];
  onUsersChanged: () => Promise<void>;
}

export function AdminView({ totalLessons, adminCodeMasteredIds, onUsersChanged }: AdminViewProps) {
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyEmail, setBusyEmail] = useState<string | null>(null);
  const [confirmDeleteEmail, setConfirmDeleteEmail] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        setUsers(json.users || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleDecision = async (email: string, decision: 'approved' | 'rejected' | 'revoked') => {
    setBusyEmail(email);
    setConfirmDeleteEmail(null);
    try {
      const res = await fetch('/api/admin/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, decision }),
      });
      if (res.ok) {
        await Promise.all([fetchUsers(), onUsersChanged()]);
      }
    } finally {
      setBusyEmail(null);
    }
  };

  const handlePermanentDelete = async (email: string) => {
    setBusyEmail(email);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setConfirmDeleteEmail(null);
        await Promise.all([fetchUsers(), onUsersChanged()]);
      }
    } finally {
      setBusyEmail(null);
    }
  };

  const pendingUsers = users.filter((u) => u.status === 'pending');
  const approvedUsers = users.filter((u) => u.status === 'approved');

  return (
    <div id="view-admin" className="mx-auto max-w-[1100px] px-4 pt-6 pb-28 sm:px-7 lg:pt-9">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="mb-1 text-2xl font-bold tracking-tight sm:text-[1.6rem]">
            Quản Trị Quyền Truy Cập &amp; Tiến Độ Học Viên
          </h1>
          <p className="text-sm text-gray-600 dark:text-zinc-400">
            Phê duyệt Gmail mới, theo dõi số bài hoàn thành, tạm thu hồi quyền hoặc xóa hẳn tài khoản khỏi hệ thống.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchUsers}
          disabled={loading}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:border-[#2ead33] hover:text-[#2ead33] dark:border-zinc-700 dark:bg-[#242526] dark:text-zinc-200"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.75} />
          <span>Làm mới danh sách</span>
        </button>
      </div>

      <div className="mb-7 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-zinc-700 dark:bg-[#242526]">
          <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-amber-600 uppercase dark:text-amber-400">
            <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Chờ Phê Duyệt</span>
          </div>
          <div className="mt-1.5 text-2xl font-bold">{pendingUsers.length}</div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-zinc-700 dark:bg-[#242526]">
          <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#2ead33] uppercase dark:text-[#45ba4b]">
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Đang Có Quyền Học</span>
          </div>
          <div className="mt-1.5 text-2xl font-bold">{approvedUsers.length}</div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-zinc-700 dark:bg-[#242526]">
          <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
            <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Tổng Gmail Đã Đăng Nhập</span>
          </div>
          <div className="mt-1.5 text-2xl font-bold">{users.length}</div>
        </div>
      </div>

      <div className="space-y-3">
        {users.map((u) => {
          const isBusy = busyEmail === u.email;
          const isSuperAdmin = u.role === 'admin';
          const isConfirmingDelete = confirmDeleteEmail === u.email;
          const effectiveCompletedCount = isSuperAdmin
            ? new Set([...(u.completedLessonIds || []), ...adminCodeMasteredIds]).size
            : u.completedCount;

          const statusCls =
            u.status === 'approved'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
              : u.status === 'pending'
                ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300'
                : 'border-gray-200 bg-gray-100 text-gray-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400';

          return (
            <div
              key={u.email}
              data-user-email={u.email}
              className="flex flex-col justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center dark:border-zinc-700 dark:bg-[#242526]"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="text-sm font-bold">{u.name}</strong>
                  <span className="font-mono text-xs text-gray-500 dark:text-zinc-400">{u.email}</span>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${statusCls}`}>
                    {isSuperAdmin ? 'Admin' : u.status}
                  </span>
                </div>

                {u.note ? (
                  <p className="text-xs text-gray-600 dark:text-zinc-300">
                    <strong>Lời nhắn:</strong> {u.note}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-zinc-400">
                  <span>
                    Tiến độ hoàn thành: <strong>{effectiveCompletedCount}/{totalLessons}</strong> bài
                  </span>
                  <span>
                    Bài đang xem: <strong className="font-mono">{u.lastLessonId}</strong>
                  </span>
                </div>
              </div>

              {!isSuperAdmin ? (
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {isConfirmingDelete ? (
                    <>
                      <button
                        type="button"
                        data-action="confirm-delete-user"
                        disabled={isBusy}
                        onClick={() => handlePermanentDelete(u.email)}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>{isBusy ? 'Đang xóa...' : 'Xác nhận xóa vĩnh viễn'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteEmail(null)}
                        className="inline-flex min-h-[34px] items-center rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                      >
                        Hủy
                      </button>
                    </>
                  ) : (
                    <>
                      {u.status !== 'approved' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDecision(u.email, 'approved')}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md bg-[#2ead33] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#248f28] disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                          <span>Phê duyệt</span>
                        </button>
                      ) : null}

                      {u.status === 'pending' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDecision(u.email, 'rejected')}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-rose-300 hover:text-rose-700 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                        >
                          <XCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                          <span>Từ chối</span>
                        </button>
                      ) : null}

                      {u.status === 'approved' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDecision(u.email, 'revoked')}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:border-amber-300 hover:text-amber-700 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                        >
                          <ShieldBan className="h-3.5 w-3.5" strokeWidth={1.75} />
                          <span>Thu hồi quyền</span>
                        </button>
                      ) : null}

                      <button
                        type="button"
                        data-action="prompt-delete-user"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteEmail(u.email)}
                        title="Xóa hẳn user & toàn bộ dữ liệu tiến trình"
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Xóa</span>
                      </button>
                    </>
                  )}
                </div>
              ) : null}
            </div>
          );
        })}

        {!loading && users.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500 dark:border-zinc-700 dark:bg-[#242526] dark:text-zinc-400">
            Chưa có tài khoản nào đăng nhập vào hệ thống.
          </div>
        ) : null}
      </div>
    </div>
  );
}
