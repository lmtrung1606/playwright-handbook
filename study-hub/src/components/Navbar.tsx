'use client';

import React, { useEffect, useRef, useState } from 'react';
import { signIn, signOut } from 'next-auth/react';
import { Check, LogIn, LogOut, Menu, Moon, ShieldCheck, Sun, User } from 'lucide-react';
import type { AccessStatus, TabId, UserRole } from '@/types/study';

interface NavbarProps {
  activeTab: TabId;
  onSwitchTab: (tab: TabId) => void;
  onOpenDrawer: () => void;
  juniorMastered: number;
  juniorTotal: number;
  totalMastered: number;
  totalLessons: number;
  mistakesCount: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  accessStatus: AccessStatus;
  userEmail?: string | null;
  userName?: string | null;
  userRole?: UserRole | null;
  pendingAdminCount: number;
  syncStatus: 'idle' | 'saving' | 'saved' | 'error';
  oauthConfigured: boolean;
  onOpenAuthGate: () => void;
}

const DUAL_MASK_SVG = (
  <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className="h-5.5 w-5.5 shrink-0 sm:h-7 sm:w-7">
    <path
      d="M16.5 11C10.5 11 7 14.5 7 21C7 29.5 13 36.5 18.5 37.5C24 36.5 29 29.5 29 21C29 14.5 25.5 11 19.5 11H16.5Z"
      fill="#D93829"
    />
    <circle cx="13.5" cy="20" r="2" fill="#fff" />
    <circle cx="22.5" cy="20" r="2" fill="#fff" />
    <path d="M14 27C15.5 25.2 20.5 25.2 22 27" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    <path
      d="M28.5 9C22 9 18 13 18 20.5C18 30 24.5 38 30.5 39C36.5 38 42 30 42 20.5C42 13 38 9 31.5 9H28.5Z"
      fill="#2EAD33"
    />
    <circle cx="25.5" cy="19.5" r="2.1" fill="#fff" />
    <circle cx="35" cy="19.5" r="2.1" fill="#fff" />
    <path d="M25.5 26.5C27.5 29.2 33 29.2 35 26.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export function Navbar({
  activeTab,
  onSwitchTab,
  onOpenDrawer,
  juniorMastered,
  juniorTotal,
  totalMastered,
  totalLessons,
  mistakesCount,
  theme,
  onToggleTheme,
  accessStatus,
  userEmail,
  userName,
  userRole,
  pendingAdminCount,
  syncStatus,
  oauthConfigured,
  onOpenAuthGate,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const isAdmin = userRole === 'admin';
  const isApproved = accessStatus === 'approved';

  const tabs: { id: TabId; label: string }[] = [
    { id: 'handbook', label: 'Lý Thuyết' },
    { id: 'practice', label: 'Luyện Phản Xạ' },
    { id: 'cheatsheet', label: 'Cheat Sheet' },
    { id: 'report', label: 'Tiến Độ' },
    {
      id: 'mistakes',
      label: isApproved && mistakesCount > 0 ? `Sổ Tay Lỗi (${mistakesCount})` : 'Sổ Tay Lỗi',
    },
    ...(isAdmin
      ? [
          {
            id: 'admin' as const,
            label: pendingAdminCount > 0 ? `Quản Trị (${pendingAdminCount})` : 'Quản Trị',
          },
        ]
      : []),
  ];

  const initialChar = (userName || userEmail || 'U').trim().charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between gap-2 border-b border-gray-200/90 bg-white px-3 sm:h-[60px] sm:bg-white/95 sm:px-5 sm:backdrop-blur-xs dark:border-[#2b2d30] dark:bg-[#242526] sm:dark:bg-[#242526]/95">
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
        <button
          type="button"
          id="mobile-drawer-btn"
          onClick={onOpenDrawer}
          aria-label="Mở danh mục bài học"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 lg:hidden dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200 dark:hover:bg-zinc-700"
        >
          <Menu className="h-4 w-4" strokeWidth={1.75} />
        </button>

        <div id="topbar-brand" className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          {DUAL_MASK_SVG}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                id="topbar-title-text"
                className="truncate text-[13.5px] font-bold tracking-tight text-gray-900 sm:text-[1.05rem] dark:text-gray-100"
              >
                Playwright Handbook
              </span>
              <span className="hidden rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 md:inline-flex dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                v1.65
              </span>
            </div>
            <div className="hidden text-[11.5px] leading-none text-gray-500 2xl:block dark:text-zinc-400">
              Sổ tay Lý thuyết &amp; Ôn tập Phỏng vấn
            </div>
          </div>
        </div>
      </div>

      <nav className="nav-tabs hidden items-center gap-0.5 lg:flex" aria-label="Điều hướng chính">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-tab={tab.id}
              onClick={() => onSwitchTab(tab.id)}
              className={`rounded-md px-2.5 py-1.5 text-[0.86rem] font-medium whitespace-nowrap transition-colors xl:px-3 ${
                isActive
                  ? 'bg-emerald-50 font-semibold text-[#2ead33] dark:bg-emerald-500/15 dark:text-[#45ba4b]'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      <div id="topbar-actions" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <div
          id="top-progress-badge"
          title="Tiến độ Junior Core & Toàn lộ trình"
          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-emerald-800 sm:px-3 sm:py-1 sm:text-xs dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#2ead33] dark:bg-[#45ba4b]" />
          <span className="sm:hidden">
            {isApproved ? `${juniorMastered}/${juniorTotal}` : 'C01'}
          </span>
          <span className="hidden sm:inline">
            {isApproved
              ? `Junior ${juniorMastered}/${juniorTotal} · Tổng ${totalMastered}/${totalLessons}`
              : 'Xem thử Bài C01'}
          </span>
        </div>

        {accessStatus === 'guest' ? (
          <button
            type="button"
            id="topbar-login-btn"
            onClick={() => (oauthConfigured ? signIn('google', { callbackUrl: '/' }) : onOpenAuthGate())}
            title="Đăng nhập bằng Gmail"
            aria-label="Đăng nhập bằng Gmail"
            className="inline-flex h-8 w-8 items-center justify-center gap-1.5 rounded-md border border-gray-200 bg-white text-xs font-semibold whitespace-nowrap text-gray-800 hover:border-[#2ead33] hover:text-[#2ead33] sm:h-9 sm:w-auto sm:px-3 dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-100"
          >
            <LogIn className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">Đăng nhập</span>
          </button>
        ) : (
          <div ref={menuRef} className="relative">
            <button
              type="button"
              id="topbar-account-btn"
              onClick={() => setMenuOpen((o) => !o)}
              title={userEmail || 'Tài khoản Gmail'}
              aria-label="Tài khoản Gmail"
              className="inline-flex h-8 w-8 items-center justify-center gap-1.5 rounded-md border border-gray-200 bg-white text-xs font-semibold text-gray-800 hover:border-[#2ead33] sm:h-9 sm:w-auto sm:px-2.5 dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-100"
            >
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#2ead33]/15 text-[11px] font-bold text-[#2ead33] dark:bg-[#45ba4b]/20 dark:text-[#45ba4b]">
                {initialChar}
              </span>
              <span className="hidden max-w-[110px] truncate md:inline">
                {userName || userEmail?.split('@')[0]}
              </span>
            </button>

            {menuOpen ? (
              <div className="absolute right-0 mt-1.5 w-64 rounded-xl border border-gray-200 bg-white p-3 shadow-lg dark:border-zinc-700 dark:bg-[#242526]">
                <div className="border-b border-gray-200/80 pb-2.5 dark:border-zinc-700">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900 dark:text-gray-100">
                    <User className="h-3.5 w-3.5 text-gray-500" strokeWidth={1.75} />
                    <span className="truncate">{userName || 'Học viên'}</span>
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[11px] text-gray-500 dark:text-zinc-400">
                    {userEmail}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#2ead33] dark:text-[#45ba4b]">
                      {isAdmin ? 'Admin' : isApproved ? 'Đã phê duyệt' : 'Chờ phê duyệt'}
                    </span>
                    {isApproved ? (
                      <span className="inline-flex items-center gap-1 text-gray-500 dark:text-zinc-400">
                        <Check className="h-3 w-3 text-[#2ead33]" strokeWidth={2} />
                        <span>
                          {syncStatus === 'saving'
                            ? 'Đang lưu...'
                            : syncStatus === 'error'
                              ? 'Lỗi lưu'
                              : 'Đã đồng bộ'}
                        </span>
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="mt-2 space-y-1">
                  {!isApproved ? (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenAuthGate();
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-gray-700 hover:bg-gray-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-[#2ead33]" strokeWidth={1.75} />
                      <span>Xem trạng thái phê duyệt</span>
                    </button>
                  ) : null}

                  {isAdmin ? (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onSwitchTab('admin');
                      }}
                      className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-gray-700 hover:bg-gray-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      <span className="inline-flex items-center gap-2">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#2ead33]" strokeWidth={1.75} />
                        <span>Quản trị học viên</span>
                      </span>
                      {pendingAdminCount > 0 ? (
                        <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                          {pendingAdminCount}
                        </span>
                      ) : null}
                    </button>
                  ) : null}

                  <button
                    type="button"
                    id="signout-menu-btn"
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        )}

        <button
          type="button"
          id="theme-toggle-btn"
          onClick={onToggleTheme}
          title="Đổi giao diện Sáng / Tối"
          className="inline-flex h-8 w-8 items-center justify-center gap-1.5 rounded-md border border-gray-200 bg-white text-xs font-medium whitespace-nowrap text-gray-700 hover:bg-gray-50 sm:h-9 sm:w-auto sm:px-3 sm:text-[13px] dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-200 dark:hover:bg-zinc-700"
        >
          {theme === 'dark' ? (
            <Sun className="h-3.5 w-3.5 text-amber-400" strokeWidth={1.75} />
          ) : (
            <Moon className="h-3.5 w-3.5 text-gray-600" strokeWidth={1.75} />
          )}
          <span className="hidden sm:inline">{theme === 'dark' ? 'Sáng' : 'Tối'}</span>
        </button>
      </div>
    </header>
  );
}
