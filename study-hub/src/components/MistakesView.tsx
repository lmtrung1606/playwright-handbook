'use client';

import React from 'react';
import type { MistakeEntry } from '@/types/study';
import { InlineCodeText } from '@/lib/highlight';

export function MistakesView({ logs }: { logs: MistakeEntry[] }) {
  return (
    <div id="view-mistakes" className="mx-auto max-w-[1100px] px-4 pt-6 pb-28 sm:px-7 lg:pt-9">
      <div className="mb-6">
        <h1 className="mb-1 text-2xl font-bold tracking-tight sm:text-[1.6rem]">
          🛠️ Sổ Tay &ldquo;Lỗi Đã Sửa &amp; Bài Học Xương Máu&rdquo;
        </h1>
        <p className="text-sm text-gray-600 dark:text-zinc-400">
          Đọc lại trang này 15 phút trước giờ phỏng vấn giúp bạn không bao giờ vấp lại lỗi cũ và có sẵn câu chuyện thực tế để kể!
        </p>
      </div>

      <div className="space-y-4">
        {logs.map((m, idx) => (
          <div
            key={`${m.lessonId}-${idx}`}
            className="rounded-xl border border-gray-200 border-l-[5px] border-l-amber-500 bg-white p-5 dark:border-zinc-700 dark:border-l-amber-500 dark:bg-[#242526]"
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="rounded-md border border-[#a6dfa8] bg-[#eaf7eb] px-2.5 py-0.5 text-xs font-bold text-[#1b6e1f] dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300">
                Bài {m.lessonId}
              </span>
              <span className="text-xs text-gray-500 dark:text-zinc-400">{m.date}</span>
            </div>
            <h3 className="mb-2.5 text-lg font-bold">{m.mistakeTitle}</h3>
            <p className="mb-2 text-[0.93rem] text-gray-700 dark:text-zinc-300">
              <strong>Chuyện gì đã xảy ra:</strong> <InlineCodeText text={m.whatHappened} />
            </p>
            <p className="mb-3 text-[0.93rem] text-gray-700 dark:text-zinc-300">
              <strong>Cách đã khắc phục:</strong> <InlineCodeText text={m.howFixed} />
            </p>
            <div className="rounded-lg border border-[#a6dfa8] bg-[#eaf7eb] px-3.5 py-2.5 text-[0.9rem] dark:border-emerald-500/40 dark:bg-emerald-500/12">
              <strong>📌 Quy tắc ghi nhớ:</strong> <InlineCodeText text={m.keyRule} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
