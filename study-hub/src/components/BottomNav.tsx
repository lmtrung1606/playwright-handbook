'use client';

import React from 'react';
import type { TabId } from '@/types/study';

interface BottomNavProps {
  activeTab: TabId;
  onSwitchTab: (tab: TabId) => void;
}

const ITEMS: { id: TabId; icon: string; label: string }[] = [
  { id: 'handbook', icon: '📖', label: 'Lý thuyết' },
  { id: 'practice', icon: '⚡', label: 'Luyện tập' },
  { id: 'cheatsheet', icon: '📜', label: 'Cheat' },
  { id: 'report', icon: '📊', label: 'Report' },
  { id: 'mistakes', icon: '🛠️', label: 'Sổ lỗi' },
];

export function BottomNav({ activeTab, onSwitchTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Điều hướng di động"
      className="bottom-nav fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-gray-200 bg-white px-1 pt-1 pb-[calc(4px+env(safe-area-inset-bottom))] shadow-[0_-2px_10px_rgba(0,0,0,0.06)] lg:hidden dark:border-[#2b2d30] dark:bg-[#242526]"
    >
      {ITEMS.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            data-tab={item.id}
            onClick={() => onSwitchTab(item.id)}
            className={`bottom-nav-btn flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-md px-1 py-1 text-center transition-colors ${
              isActive
                ? 'font-bold text-[#2ead33] dark:text-[#45ba4b]'
                : 'font-medium text-gray-500 dark:text-zinc-400'
            }`}
          >
            <span className="text-[1.05rem] leading-none">{item.icon}</span>
            <span className="text-[11px] leading-tight whitespace-nowrap">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
