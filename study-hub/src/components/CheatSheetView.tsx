'use client';

import React, { RefObject, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import type { CheatSheetSection } from '@/types/study';
import { HighlightedCode, InlineCodeText } from '@/lib/highlight';

interface CheatSheetViewProps {
  sections: CheatSheetSection[];
  searchInputRef: RefObject<HTMLInputElement | null>;
}

export function CheatSheetView({ sections, searchInputRef }: CheatSheetViewProps) {
  const [query, setQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const filtered = sections
    .map((sec) => ({
      ...sec,
      items: sec.items.filter((it) =>
        !q ? true : `${sec.category} ${it.label} ${it.syntax} ${it.tip}`.toLowerCase().includes(q),
      ),
    }))
    .filter((sec) => sec.items.length > 0);

  return (
    <div id="view-cheatsheet" className="mx-auto max-w-[1120px] px-4 pt-6 pb-28 sm:px-7 lg:pt-9">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="mb-1 text-2xl font-bold tracking-tight sm:text-[1.6rem]">
            Cheat Sheet 1 Trang — Ôn Cấp Tốc Trước Giờ Phỏng Vấn
          </h1>
          <p className="text-sm text-gray-600 dark:text-zinc-400">
            Toàn bộ cú pháp cốt lõi dễ tra cứu nhất trên cả máy tính lẫn điện thoại.
          </p>
        </div>

        <div className="relative w-full sm:max-w-[320px]">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400"
            strokeWidth={1.75}
          />
          <input
            ref={searchInputRef}
            type="search"
            id="cheat-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Lọc nhanh (vd: iframe, 403, storageState)..."
            className="w-full rounded-md border border-gray-200 bg-white py-2 pr-3.5 pl-9 text-sm outline-none focus:border-[#2ead33] focus:ring-2 focus:ring-[#2ead33]/15 dark:border-zinc-700 dark:bg-[#242526]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((sec) => (
          <div
            key={sec.id}
            className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-5 dark:border-zinc-700 dark:bg-[#242526]"
          >
            <h2 className="mb-2.5 text-base font-bold text-[#2ead33] dark:text-[#45ba4b]">{sec.category}</h2>
            <div className="divide-y divide-gray-200/80 dark:divide-zinc-700">
              {sec.items.map((it, idx) => {
                const key = `${sec.id}-${idx}`;
                return (
                  <div key={key} className="py-3 first:pt-1 last:pb-0">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <strong className="text-[0.9rem]">{it.label}</strong>
                      <button
                        type="button"
                        onClick={() => {
                          if (navigator.clipboard) navigator.clipboard.writeText(it.syntax);
                          setCopiedKey(key);
                          setTimeout(() => setCopiedKey(null), 1200);
                        }}
                        className="inline-flex shrink-0 items-center gap-1 rounded border border-gray-200 bg-gray-50 px-2 py-0.5 text-xs font-medium text-gray-700 hover:border-[#2ead33] hover:text-[#2ead33] dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200"
                      >
                        {copiedKey === key ? (
                          <Check className="h-3 w-3 text-[#2ead33]" strokeWidth={2.25} />
                        ) : (
                          <>
                            <Copy className="h-3 w-3" strokeWidth={1.75} />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <div className="max-w-full overflow-hidden rounded-md border border-gray-200 bg-[#1e2127] dark:border-zinc-700 dark:bg-[#121316]">
                      <pre className="m-0 max-w-full overflow-x-auto px-3 py-2.5 font-mono text-xs leading-[1.6] text-[#f8f8f2]">
                        <code>
                          <HighlightedCode code={it.syntax} />
                        </code>
                      </pre>
                    </div>
                    <div className="mt-1.5 text-xs text-gray-500 dark:text-zinc-400">
                      <InlineCodeText text={it.tip} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
