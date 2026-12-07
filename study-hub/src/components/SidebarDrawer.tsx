'use client';

import React, { RefObject } from 'react';
import type { Lesson, LessonLevel, Stage } from '@/types/study';

interface SidebarDrawerProps {
  stages: Stage[];
  lessons: Lesson[];
  activeLessonId: string;
  onSelectLesson: (id: string) => void;
  activeLevel: 'all' | LessonLevel;
  onChangeLevel: (lvl: 'all' | LessonLevel) => void;
  activeFilter: 'all' | 'mastered' | 'not_started' | 'starred';
  onChangeFilter: (flt: 'all' | 'mastered' | 'not_started' | 'starred') => void;
  searchQuery: string;
  onChangeSearch: (q: string) => void;
  starredLessons: Record<string, boolean>;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
}

function getLevelBadgeClass(level: LessonLevel) {
  if (level === 'junior') {
    return 'border-[#a6dfa8] bg-[#eaf7eb] text-[#1b6e1f] dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300';
  }
  if (level === 'middle') {
    return 'border-sky-300 bg-sky-50 text-sky-700 dark:border-sky-500/35 dark:bg-sky-500/15 dark:text-sky-300';
  }
  return 'border-purple-300 bg-purple-50 text-purple-700 dark:border-purple-500/35 dark:bg-purple-500/15 dark:text-purple-300';
}

export function SidebarDrawer({
  stages,
  lessons,
  activeLessonId,
  onSelectLesson,
  activeLevel,
  onChangeLevel,
  activeFilter,
  onChangeFilter,
  searchQuery,
  onChangeSearch,
  starredLessons,
  isOpenMobile,
  onCloseMobile,
  searchInputRef,
}: SidebarDrawerProps) {
  const q = searchQuery.trim().toLowerCase();

  const levelButtons: { id: 'all' | LessonLevel; label: string }[] = [
    { id: 'all', label: 'Tất cả (42)' },
    { id: 'junior', label: '🎯 Junior (21)' },
    { id: 'middle', label: '⚡ Middle (14)' },
    { id: 'senior', label: '🧠 Senior (7)' },
  ];

  const filterButtons: { id: 'all' | 'mastered' | 'not_started' | 'starred'; label: string }[] = [
    { id: 'all', label: 'Mọi bài' },
    { id: 'mastered', label: '✓ Mastered' },
    { id: 'not_started', label: 'Chưa học' },
    { id: 'starred', label: '⭐ Đã lưu' },
  ];

  let totalRendered = 0;

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile ? (
        <div
          id="drawer-backdrop"
          onClick={onCloseMobile}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] lg:hidden"
        />
      ) : null}

      <aside
        id="lesson-sidebar"
        aria-label="Danh mục 42 định nghĩa"
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(320px,86vw)] flex-col border-r border-gray-200 bg-[#f6f8fa] shadow-xl transition-transform duration-200 lg:sticky lg:top-[60px] lg:z-10 lg:h-[calc(100vh-60px)] lg:w-[310px] lg:translate-x-0 lg:shadow-none dark:border-[#2b2d30] dark:bg-[#18191a] ${
          isOpenMobile ? 'open translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Mobile Drawer Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 lg:hidden dark:border-[#2b2d30]">
          <strong className="text-sm font-bold">Danh Mục Lộ Trình (42 bài)</strong>
          <button
            type="button"
            id="drawer-close-btn"
            onClick={onCloseMobile}
            aria-label="Đóng danh mục"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-gray-300 bg-white text-sm dark:border-zinc-700 dark:bg-zinc-800"
          >
            ✕
          </button>
        </div>

        {/* Search & Filters */}
        <div className="border-b border-gray-200 p-3 dark:border-[#2b2d30]">
          <input
            ref={searchInputRef}
            type="search"
            id="lesson-search"
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="🔍 Tìm định nghĩa, API (Phím / )..."
            className="mb-2.5 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-[0.86rem] text-gray-900 outline-none focus:border-[#2ead33] focus:ring-2 focus:ring-[#2ead33]/20 dark:border-zinc-700 dark:bg-[#242526] dark:text-gray-100"
          />

          <div className="mb-1 text-[11px] font-bold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
            Mục tiêu phỏng vấn:
          </div>
          <div id="level-filter-pills" className="flex flex-wrap gap-1">
            {levelButtons.map((b) => (
              <button
                key={b.id}
                type="button"
                data-level={b.id}
                onClick={() => onChangeLevel(b.id)}
                className={`rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold transition-colors ${
                  activeLevel === b.id
                    ? 'border-[#2ead33] bg-[#2ead33] text-white'
                    : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-100 dark:border-zinc-700 dark:bg-[#242526] dark:text-zinc-300'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="mt-2 mb-1 text-[11px] font-bold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
            Trạng thái:
          </div>
          <div id="status-filter-pills" className="flex flex-wrap gap-1">
            {filterButtons.map((b) => (
              <button
                key={b.id}
                type="button"
                data-filter={b.id}
                onClick={() => onChangeFilter(b.id)}
                className={`rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold transition-colors ${
                  activeFilter === b.id
                    ? 'border-[#2ead33] bg-[#2ead33] text-white'
                    : 'border-gray-300 bg-white text-gray-600 hover:bg-gray-100 dark:border-zinc-700 dark:bg-[#242526] dark:text-zinc-300'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Stage & Lesson List */}
        <div id="lesson-list" className="flex-1 overflow-y-auto px-2 py-3 pb-10">
          {stages.map((stage) => {
            const stageLessons = lessons.filter((lesson) => {
              if (lesson.stageId !== stage.id) return false;
              if (activeLevel !== 'all' && lesson.level !== activeLevel) return false;
              if (activeFilter === 'mastered' && lesson.status !== 'mastered') return false;
              if (activeFilter === 'not_started' && lesson.status !== 'not_started') return false;
              if (activeFilter === 'starred' && !starredLessons[lesson.id]) return false;
              if (q) {
                const hay = `${lesson.id} ${lesson.title} ${lesson.keywords.join(' ')} ${lesson.oneLiner}`.toLowerCase();
                if (!hay.includes(q)) return false;
              }
              return true;
            });

            if (stageLessons.length === 0) return null;
            totalRendered += stageLessons.length;

            const allInStage = lessons.filter((l) => l.stageId === stage.id);
            const doneInStage = allInStage.filter((l) => l.status === 'mastered').length;

            return (
              <div key={stage.id} className="mb-4">
                <div className="flex items-center justify-between px-2.5 py-1 text-[11.5px] font-bold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
                  <span>
                    Chặng {stage.number} · {stage.title}
                  </span>
                  <span>
                    {doneInStage}/{allInStage.length}
                  </span>
                </div>

                {stageLessons.map((lesson) => {
                  const isActive = lesson.id === activeLessonId;
                  const isMastered = lesson.status === 'mastered';
                  const isProgress = lesson.status === 'theory_done' || lesson.status === 'code_passed';

                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      data-lesson-id={lesson.id}
                      onClick={() => onSelectLesson(lesson.id)}
                      className={`lesson-item mb-0.5 flex w-full items-start gap-2 rounded-r-md border-l-[3px] px-2.5 py-2 text-left transition-colors ${
                        isActive
                          ? 'border-l-[#2ead33] bg-[#eaf7eb] font-semibold text-[#1b6e1f] dark:border-l-[#45ba4b] dark:bg-emerald-500/15 dark:text-emerald-300'
                          : 'border-l-transparent text-gray-700 hover:bg-gray-200/70 dark:text-zinc-300 dark:hover:bg-zinc-800/80'
                      }`}
                    >
                      <span
                        className={`mt-0.5 inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                          isMastered
                            ? 'bg-[#2ead33] text-white'
                            : isProgress
                              ? 'bg-amber-500 text-white'
                              : 'border-[1.5px] border-gray-300 bg-white dark:border-zinc-600 dark:bg-zinc-800'
                        }`}
                      >
                        {isMastered ? '✓' : isProgress ? '◐' : ''}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-bold text-[#2ead33] dark:text-[#45ba4b]">
                          <span>
                            {starredLessons[lesson.id] ? '⭐ ' : ''}
                            {lesson.id}
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0 text-[10px] font-bold uppercase ${getLevelBadgeClass(lesson.level)}`}
                          >
                            {lesson.level}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[13.5px] leading-[1.42] break-words">{lesson.title}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })}

          {totalRendered === 0 ? (
            <div className="p-6 text-center text-sm text-gray-500 dark:text-zinc-400">
              Không có bài học nào khớp bộ lọc hiện tại.
            </div>
          ) : null}
        </div>
      </aside>
    </>
  );
}
