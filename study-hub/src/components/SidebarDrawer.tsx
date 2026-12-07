'use client';

import React, { RefObject } from 'react';
import { Check, Lock, Search, Star, X } from 'lucide-react';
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
  isLockedForGuest: boolean;
}

function getLevelBadgeClass(level: LessonLevel) {
  if (level === 'junior') {
    return 'border-emerald-200 bg-emerald-50/80 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300';
  }
  if (level === 'middle') {
    return 'border-sky-200 bg-sky-50/80 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300';
  }
  return 'border-violet-200 bg-violet-50/80 text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300';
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
  isLockedForGuest,
}: SidebarDrawerProps) {
  const q = searchQuery.trim().toLowerCase();

  const levelButtons: { id: 'all' | LessonLevel; label: string }[] = [
    { id: 'all', label: 'Tất cả (42)' },
    { id: 'junior', label: 'Junior (21)' },
    { id: 'middle', label: 'Middle (14)' },
    { id: 'senior', label: 'Senior (7)' },
  ];

  const filterButtons: { id: 'all' | 'mastered' | 'not_started' | 'starred'; label: string }[] = [
    { id: 'all', label: 'Mọi bài' },
    { id: 'mastered', label: 'Hoàn thành' },
    { id: 'not_started', label: 'Chưa học' },
    { id: 'starred', label: 'Đã lưu' },
  ];

  let totalRendered = 0;

  return (
    <>
      {isOpenMobile ? (
        <div
          id="drawer-backdrop"
          onClick={onCloseMobile}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] lg:hidden"
        />
      ) : null}

      <aside
        id="lesson-sidebar"
        aria-label="Danh mục 42 định nghĩa"
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(320px,86vw)] flex-col border-r border-gray-200/90 bg-[#f8f9fb] shadow-xl transition-transform duration-200 lg:sticky lg:top-[60px] lg:z-10 lg:h-[calc(100vh-60px)] lg:w-[306px] lg:translate-x-0 lg:shadow-none dark:border-[#2b2d30] dark:bg-[#18191a] ${
          isOpenMobile ? 'open translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 lg:hidden dark:border-[#2b2d30]">
          <strong className="text-sm font-semibold">Danh Mục Lộ Trình (42 bài)</strong>
          <button
            type="button"
            id="drawer-close-btn"
            onClick={onCloseMobile}
            aria-label="Đóng danh mục"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-gray-200 bg-white text-gray-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-gray-300"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="border-b border-gray-200/80 p-3 dark:border-[#2b2d30]">
          <div className="relative mb-2.5">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-gray-400"
              strokeWidth={1.75}
            />
            <input
              ref={searchInputRef}
              type="search"
              id="lesson-search"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="Tìm định nghĩa, API (Phím / )..."
              className="w-full rounded-md border border-gray-200 bg-white py-1.5 pr-3 pl-8 text-[0.84rem] text-gray-900 outline-none focus:border-[#2ead33] focus:ring-2 focus:ring-[#2ead33]/15 dark:border-zinc-700 dark:bg-[#242526] dark:text-gray-100"
            />
          </div>

          <div className="mb-1 text-[10.5px] font-semibold tracking-wider text-gray-400 uppercase dark:text-zinc-500">
            Cấp độ phỏng vấn
          </div>
          <div id="level-filter-pills" className="flex flex-wrap gap-1">
            {levelButtons.map((b) => (
              <button
                key={b.id}
                type="button"
                data-level={b.id}
                onClick={() => onChangeLevel(b.id)}
                className={`rounded-md border px-2 py-0.5 text-[11.5px] font-medium transition-colors ${
                  activeLevel === b.id
                    ? 'border-[#2ead33] bg-[#2ead33] text-white'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50 dark:border-zinc-700 dark:bg-[#242526] dark:text-zinc-300'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="mt-2 mb-1 text-[10.5px] font-semibold tracking-wider text-gray-400 uppercase dark:text-zinc-500">
            Trạng thái
          </div>
          <div id="status-filter-pills" className="flex flex-wrap gap-1">
            {filterButtons.map((b) => (
              <button
                key={b.id}
                type="button"
                data-filter={b.id}
                onClick={() => onChangeFilter(b.id)}
                className={`rounded-md border px-2 py-0.5 text-[11.5px] font-medium transition-colors ${
                  activeFilter === b.id
                    ? 'border-[#2ead33] bg-[#2ead33] text-white'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50 dark:border-zinc-700 dark:bg-[#242526] dark:text-zinc-300'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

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
                <div className="flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
                  <span>
                    Chặng {stage.number} · {stage.title}
                  </span>
                  <span className="font-mono text-[10.5px]">
                    {doneInStage}/{allInStage.length}
                  </span>
                </div>

                {stageLessons.map((lesson) => {
                  const isActive = lesson.id === activeLessonId;
                  const isLessonLocked = isLockedForGuest && lesson.id !== 'C01';
                  const isMastered = !isLessonLocked && lesson.status === 'mastered';
                  const isProgress =
                    !isLessonLocked &&
                    (lesson.status === 'theory_done' || lesson.status === 'code_passed');

                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      data-lesson-id={lesson.id}
                      onClick={() => onSelectLesson(lesson.id)}
                      className={`lesson-item mb-0.5 flex w-full items-start gap-2.5 rounded-r-md border-l-2 px-2.5 py-2 text-left transition-colors ${
                        isActive
                          ? 'border-l-[#2ead33] bg-emerald-50/90 font-semibold text-emerald-950 dark:border-l-[#45ba4b] dark:bg-emerald-500/12 dark:text-emerald-200'
                          : 'border-l-transparent text-gray-700 hover:bg-gray-200/60 dark:text-zinc-300 dark:hover:bg-zinc-800/70'
                      }`}
                    >
                      <span
                        className={`mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                          isLessonLocked
                            ? 'text-gray-400 dark:text-zinc-500'
                            : isMastered
                              ? 'bg-[#2ead33] text-white'
                              : isProgress
                                ? 'border-[1.5px] border-amber-500 bg-amber-500/15'
                                : 'border border-gray-300 bg-white dark:border-zinc-600 dark:bg-zinc-800'
                        }`}
                      >
                        {isLessonLocked ? (
                          <Lock className="h-3 w-3" strokeWidth={1.75} />
                        ) : isMastered ? (
                          <Check className="h-2.5 w-2.5" strokeWidth={2.75} />
                        ) : null}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#2ead33] dark:text-[#45ba4b]">
                          <span className="font-mono">{lesson.id}</span>
                          <span
                            className={`rounded border px-1.5 py-0 text-[9.5px] font-semibold uppercase ${getLevelBadgeClass(lesson.level)}`}
                          >
                            {lesson.level}
                          </span>
                          {isLockedForGuest && lesson.id === 'C01' ? (
                            <span className="rounded border border-emerald-200 bg-white px-1.5 py-0 text-[9.5px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-zinc-800 dark:text-emerald-300">
                              Xem thử
                            </span>
                          ) : null}
                          {starredLessons[lesson.id] ? (
                            <Star className="h-3 w-3 fill-amber-400 text-amber-500" strokeWidth={1.75} />
                          ) : null}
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
