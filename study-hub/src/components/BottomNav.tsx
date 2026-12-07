'use client';

import React from 'react';
import { BarChart3, BookOpen, FileCode2, History, Layers, type LucideIcon } from 'lucide-react';
import type { TabId } from '@/types/study';

interface BottomNavProps {
  activeTab: TabId;
  onSwitchTab: (tab: TabId) => void;
}

const ITEMS: { id: TabId; Icon: LucideIcon; label: string }[] = [
  { id: 'handbook', Icon: BookOpen, label: 'Lý thuyết' },
  { id: 'practice', Icon: Layers, label: 'Luyện tập' },
  { id: 'cheatsheet', Icon: FileCode2, label: 'Cheat' },
  { id: 'report', Icon: BarChart3, label: 'Tiến độ' },
  { id: 'mistakes', Icon: History, label: 'Sổ lỗi' },
];

export function BottomNav({ activeTab, onSwitchTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Điều hướng di động"
      className="bottom-nav fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-gray-200 bg-white/95 px-1 pt-1 pb-[calc(4px+env(safe-area-inset-bottom))] backdrop-blur-xs lg:hidden dark:border-[#2b2d30] dark:bg-[#242526]/95"
    >
      {ITEMS.map(({ id, Icon, label }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            data-tab={id}
            onClick={() => onSwitchTab(id)}
            className={`bottom-nav-btn flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-md px-1 py-1 text-center transition-colors ${
              isActive
                ? 'font-semibold text-[#2ead33] dark:text-[#45ba4b]'
                : 'font-medium text-gray-500 hover:text-gray-800 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 2.1 : 1.75} />
            <span className="text-[11px] leading-none whitespace-nowrap">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
