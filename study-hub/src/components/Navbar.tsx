'use client';

import React from 'react';
import type { TabId } from '@/types/study';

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
}

const DUAL_MASK_SVG = (
  <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className="h-6 w-6 shrink-0 sm:h-7 sm:w-7">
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
}: NavbarProps) {
  const tabs: { id: TabId; label: string }[] = [
    { id: 'handbook', label: 'Docs · Lý Thuyết' },
    { id: 'practice', label: 'Luyện Phản Xạ' },
    { id: 'cheatsheet', label: 'Cheat Sheet' },
    { id: 'report', label: 'Report Tiến Độ' },
    { id: 'mistakes', label: `Sổ Tay Lỗi (${mistakesCount})` },
  ];

  return (
    <header className="sticky top-0 z-40 flex h-14 w-full items-center justify-between gap-2 border-b border-gray-200 bg-white px-3 shadow-xs sm:h-[60px] sm:px-5 dark:border-[#2b2d30] dark:bg-[#242526]">
      {/* Left Cluster: Mobile Drawer Trigger + Brand (min-w-0 prevents pushing right cluster off-screen!) */}
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
        <button
          type="button"
          id="mobile-drawer-btn"
          onClick={onOpenDrawer}
          aria-label="Mở danh mục bài học"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-white text-sm font-bold text-gray-800 hover:bg-gray-100 lg:hidden dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-100 dark:hover:bg-zinc-700"
        >
          ☰
        </button>

        <div id="topbar-brand" className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          {DUAL_MASK_SVG}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                id="topbar-title-text"
                className="truncate text-[14px] font-bold tracking-tight text-gray-900 sm:text-[1.05rem] dark:text-gray-100"
              >
                Playwright Handbook
              </span>
              <span className="hidden rounded-full border border-[#a6dfa8] bg-[#eaf7eb] px-2 py-0.5 text-[11px] font-semibold text-[#1b6e1f] md:inline-flex dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300">
                v1.65
              </span>
            </div>
            <div className="hidden text-[11.5px] leading-none text-gray-500 xl:block dark:text-zinc-400">
              Sổ tay Lý thuyết &amp; Ôn tập Phỏng vấn
            </div>
          </div>
        </div>
      </div>

      {/* Center Desktop Navigation Tabs */}
      <nav className="nav-tabs hidden items-center gap-1 lg:flex" aria-label="Điều hướng chính">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              data-tab={tab.id}
              onClick={() => onSwitchTab(tab.id)}
              className={`rounded-md px-3 py-1.5 text-[0.88rem] font-semibold whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[#eaf7eb] text-[#2ead33] dark:bg-emerald-500/15 dark:text-[#45ba4b]'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-[#2ead33] dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-[#45ba4b]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Right Cluster: Compact Mobile Progress Pill + Theme Toggle (shrink-0, zero overlap!) */}
      <div id="topbar-actions" className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
        <div
          id="top-progress-badge"
          title="Tiến độ Junior Core & Toàn lộ trình"
          className="rounded-full border border-[#a6dfa8] bg-[#eaf7eb] px-2 py-0.5 text-[11px] font-bold whitespace-nowrap text-[#1b6e1f] sm:px-3 sm:py-1 sm:text-xs dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300"
        >
          <span className="sm:hidden">
            🎯 {juniorMastered}/{juniorTotal}
          </span>
          <span className="hidden sm:inline">
            🎯 Junior {juniorMastered}/{juniorTotal} · Tổng {totalMastered}/{totalLessons}
          </span>
        </div>

        <button
          type="button"
          id="theme-toggle-btn"
          onClick={onToggleTheme}
          title="Đổi giao diện Sáng / Tối"
          className="inline-flex h-8 w-8 items-center justify-center gap-1 rounded-md border border-gray-300 bg-white text-xs font-semibold whitespace-nowrap text-gray-800 hover:bg-gray-100 sm:h-9 sm:w-auto sm:px-3 sm:text-[13px] dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-100 dark:hover:bg-zinc-700"
        >
          <span>{theme === 'dark' ? '☀️' : '🌙'}</span>
          <span className="hidden sm:inline">{theme === 'dark' ? 'Sáng' : 'Tối'}</span>
        </button>
      </div>
    </header>
  );
}
