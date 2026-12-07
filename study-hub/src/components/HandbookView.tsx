'use client';

import React, { useState } from 'react';
import type { Lesson, LessonLevel, Stage } from '@/types/study';
import { HighlightedCode, InlineCodeText } from '@/lib/highlight';

interface HandbookViewProps {
  lesson: Lesson;
  stage: Stage;
  prevLesson: Lesson | null;
  nextLesson: Lesson | null;
  playwrightVersion: string;
  isStarred: boolean;
  onToggleStar: () => void;
  personalNote: string;
  onChangeNote: (val: string) => void;
  onJumpLesson: (id: string) => void;
}

function getLevelLabel(level: LessonLevel) {
  if (level === 'junior') return '🎯 Junior Core';
  if (level === 'middle') return '⚡ Middle';
  return '🧠 Senior';
}

export function HandbookView({
  lesson,
  stage,
  prevLesson,
  nextLesson,
  playwrightVersion,
  isStarred,
  onToggleStar,
  personalNote,
  onChangeNote,
  onJumpLesson,
}: HandbookViewProps) {
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [revealedQA, setRevealedQA] = useState<Record<string, boolean>>({});

  const t = lesson.deepTheory;

  const statusMeta =
    lesson.status === 'mastered'
      ? {
          label: '✓ Mastered',
          cls: 'border-[#2ead33] bg-[#e6f6e6] text-[#114214] dark:border-[#45ba4b] dark:bg-emerald-500/15 dark:text-emerald-200',
        }
      : lesson.status === 'theory_done' || lesson.status === 'code_passed'
        ? {
            label: '◐ Đang học',
            cls: 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200',
          }
        : {
            label: 'Chưa học',
            cls: 'border-gray-300 bg-gray-100 text-gray-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400',
          };

  const tocItems = [
    { id: 'sec-hero', label: 'Tổng quan & Từ khóa' },
    ...(lesson.myReport ? [{ id: 'sec-report', label: '🏆 Report của tôi' }] : []),
    { id: 'sec-step1', label: 'Bước 1 · Bản chất' },
    { id: 'sec-step2', label: 'Bước 2 · Giải phẫu Code' },
    { id: 'sec-step3', label: 'Bước 3 · Đúng vs Sai' },
    { id: 'sec-step4', label: 'Bước 4 · Hỏi xoáy 10/10' },
    { id: 'sec-notes', label: '📝 Ghi chú riêng' },
  ];

  const handleCopyPrompt = () => {
    const cmd = `Dạy mình và cho làm bài tập thực hành bài ${lesson.id} (${lesson.title})`;
    if (navigator.clipboard) navigator.clipboard.writeText(cmd);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const handleCopyCode = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(t.codeWalkthrough.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  };

  return (
    <>
      <article className="mx-auto w-full max-w-[880px] min-w-0 px-4 pt-6 pb-28 sm:px-8 lg:pt-9 xl:px-11">
        {/* Hero */}
        <div id="sec-hero" className="mb-7 scroll-mt-20 border-b border-gray-200 pb-6 dark:border-[#2b2d30]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-[#a6dfa8] bg-[#eaf7eb] px-2.5 py-1 text-xs font-bold text-[#1b6e1f] dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300">
                Chặng {stage.number}: {stage.title}
              </span>
              <span className="rounded-md border border-gray-300 bg-gray-100 px-2.5 py-1 text-xs font-bold text-gray-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                {getLevelLabel(lesson.level)}
              </span>
            </div>
            <span className={`rounded-full border px-3 py-0.5 text-xs font-bold ${statusMeta.cls}`}>
              {statusMeta.label}
            </span>
          </div>

          <h1 className="lesson-title mb-3 text-2xl leading-[1.32] font-bold tracking-tight break-words sm:text-[1.9rem]">
            {lesson.id} — {lesson.title}
          </h1>

          <p className="mb-4 text-[1.02rem] leading-[1.75] text-gray-600 dark:text-zinc-300">
            <InlineCodeText text={lesson.oneLiner} />
          </p>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {lesson.keywords.map((kw) => (
              <span
                key={kw}
                className="rounded-md border border-gray-300 bg-gray-100 px-2.5 py-1 font-mono text-xs text-gray-800 break-all sm:break-normal dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
              >
                {kw}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              id="copy-learn-prompt-btn"
              onClick={handleCopyPrompt}
              className="min-h-[38px] rounded-md bg-[#2ead33] px-3.5 py-1.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#248f28]"
            >
              {copiedPrompt
                ? '✓ Đã copy lệnh — Dán vào khung chat AI nhé!'
                : `🤖 Copy lệnh học & làm bài ${lesson.id}`}
            </button>

            <button
              type="button"
              id="toggle-star-btn"
              onClick={onToggleStar}
              className={`min-h-[38px] rounded-md border px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                isStarred
                  ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200'
                  : 'border-gray-300 bg-white text-gray-800 hover:border-[#2ead33] hover:text-[#2ead33] dark:border-zinc-700 dark:bg-[#242526] dark:text-gray-200'
              }`}
            >
              {isStarred ? '⭐ Đã đánh dấu quan trọng' : '☆ Đánh dấu cần ôn kỹ'}
            </button>
          </div>
        </div>

        {/* Personal Lesson Report */}
        {lesson.myReport ? (
          <div
            id="sec-report"
            className="mb-8 scroll-mt-20 rounded-lg border border-[#2ead33] border-l-[5px] bg-[#e6f6e6] p-5 dark:border-[#45ba4b] dark:bg-emerald-500/12"
          >
            <h2 className="mb-3 text-lg font-bold text-[#114214] dark:text-emerald-200">
              🏆 Report Kết Quả Học Tập Của Tôi ({lesson.id})
            </h2>
            <div className="mb-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-md border border-gray-200 bg-white p-3 dark:border-zinc-700 dark:bg-[#242526]">
                <div className="text-[11px] font-bold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
                  Điểm Hỏi Xoáy Phỏng Vấn
                </div>
                <div className="mt-1 text-[15px] font-bold">{lesson.myReport.interviewScore}</div>
              </div>
              <div className="rounded-md border border-gray-200 bg-white p-3 dark:border-zinc-700 dark:bg-[#242526]">
                <div className="text-[11px] font-bold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
                  Kết Quả Chạy Playwright
                </div>
                <div className="mt-1 text-[15px] font-bold">{lesson.myReport.testRunSummary}</div>
              </div>
              <div className="rounded-md border border-gray-200 bg-white p-3 dark:border-zinc-700 dark:bg-[#242526]">
                <div className="text-[11px] font-bold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
                  Hoàn Thành Lúc
                </div>
                <div className="mt-1 text-[15px] font-bold">{lesson.myReport.completedAt}</div>
              </div>
            </div>
            <p className="mb-1.5 text-[0.94rem]">
              <strong>Đúc kết cá nhân:</strong> <InlineCodeText text={lesson.myReport.yourTakeaway} />
            </p>
            <p className="text-xs text-gray-600 dark:text-zinc-400">
              File bài làm:{' '}
              <code className="rounded bg-white/80 px-1.5 py-0.5 font-mono dark:bg-zinc-800">
                {lesson.myReport.exerciseFile}
              </code>
            </p>
          </div>
        ) : null}

        {/* Bước 1: Mental Model */}
        <section id="sec-step1" className="mb-9 scroll-mt-20">
          <h2 className="mb-4 flex flex-wrap items-center gap-2.5 border-b border-gray-200 pb-2.5 text-xl font-bold dark:border-[#2b2d30]">
            <span className="rounded bg-[#2ead33] px-2.5 py-0.5 text-xs font-bold text-white uppercase">Bước 1</span>
            <span>Hiểu Bản Chất Cực Dễ (Mental Model)</span>
          </h2>

          <div className="mb-5 rounded-r-lg border-l-[5px] border-l-[#009400] bg-[#e6f6e6] px-4 py-3.5 text-[0.96rem] leading-[1.78] text-[#003100] dark:border-l-[#45ba4b] dark:bg-emerald-500/15 dark:text-emerald-100">
            <span className="mb-1 block text-xs font-bold tracking-wider uppercase">💡 Ví dụ liên tưởng dễ nhớ:</span>
            <InlineCodeText text={t.analogy} />
          </div>

          {t.whyItMatters.length > 0 ? (
            <div className="mb-4">
              <strong className="text-[0.96rem]">Vì sao kiến thức này quan trọng khi đi làm &amp; phỏng vấn?</strong>
              <ul className="mt-1.5 list-disc space-y-1.5 pl-5 text-[0.95rem] text-gray-700 dark:text-zinc-300">
                {t.whyItMatters.map((w, i) => (
                  <li key={i}>
                    <InlineCodeText text={w} />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="mt-4 grid gap-3">
            {t.coreMechanics.map((m, i) => (
              <div
                key={i}
                className="min-w-0 rounded-lg border border-gray-200 border-l-4 border-l-[#2ead33] bg-[#f6f8fa] p-3.5 sm:px-4 dark:border-[#2b2d30] dark:border-l-[#45ba4b] dark:bg-[#18191a]"
              >
                <div className="mb-1 text-[0.98rem] font-bold">
                  <InlineCodeText text={m.term} />
                </div>
                <p className="m-0 text-[0.94rem] leading-[1.72] text-gray-700 dark:text-zinc-300">
                  <InlineCodeText text={m.detail} />
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bước 2: Code Walkthrough */}
        <section id="sec-step2" className="mb-9 scroll-mt-20">
          <h2 className="mb-3 flex flex-wrap items-center gap-2.5 border-b border-gray-200 pb-2.5 text-xl font-bold dark:border-[#2b2d30]">
            <span className="rounded bg-[#2ead33] px-2.5 py-0.5 text-xs font-bold text-white uppercase">Bước 2</span>
            <span>Giải Phẫu Cú Pháp &amp; Code Thực Tế</span>
          </h2>
          <p className="mb-3 text-[0.95rem] text-gray-600 dark:text-zinc-300">
            <InlineCodeText text={t.codeWalkthrough.caption} />
          </p>

          <div className="max-w-full overflow-hidden rounded-lg border border-gray-300 bg-[#1e2127] shadow-xs dark:border-zinc-700 dark:bg-[#121316]">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#282c34] px-3.5 py-2 text-xs font-semibold text-slate-300 dark:bg-[#1e2025]">
              <span>Playwright {playwrightVersion} · TypeScript</span>
              <button
                type="button"
                id="copy-code-btn"
                onClick={handleCopyCode}
                className="shrink-0 rounded border border-white/20 bg-white/5 px-2.5 py-1 text-xs font-semibold text-slate-100 hover:border-[#45ba4b] hover:bg-[#2ead33]/30"
              >
                {copiedCode ? 'Đã copy ✓' : 'Copy code'}
              </button>
            </div>
            <pre className="code-block m-0 max-w-full overflow-x-auto p-4 font-mono text-[0.85rem] leading-[1.7] text-[#f8f8f2]">
              <code>
                <HighlightedCode code={t.codeWalkthrough.code} />
              </code>
            </pre>
          </div>
        </section>

        {/* Bước 3: Anti-patterns */}
        <section id="sec-step3" className="mb-9 scroll-mt-20">
          <h2 className="mb-4 flex flex-wrap items-center gap-2.5 border-b border-gray-200 pb-2.5 text-xl font-bold dark:border-[#2b2d30]">
            <span className="rounded bg-[#2ead33] px-2.5 py-0.5 text-xs font-bold text-white uppercase">Bước 3</span>
            <span>Đối Chiếu ĐÚNG vs SAI (Tránh Bẫy Phỏng Vấn)</span>
          </h2>

          <div className="space-y-4">
            {t.antiPatterns.map((ap, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-lg border border-gray-300 dark:border-zinc-700"
              >
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="border-b border-gray-300 bg-[#ffebec] p-4 text-[0.93rem] leading-[1.68] text-[#4b1113] md:border-r md:border-b-0 dark:border-zinc-700 dark:bg-rose-500/14 dark:text-rose-200">
                    <span className="mb-1 block text-xs font-bold tracking-wide uppercase">
                      ❌ Cách làm sai / Dễ bị trừ điểm
                    </span>
                    <InlineCodeText text={ap.bad} />
                  </div>
                  <div className="bg-[#e6f6e6] p-4 text-[0.93rem] leading-[1.68] text-[#114214] dark:bg-emerald-500/14 dark:text-emerald-200">
                    <span className="mb-1 block text-xs font-bold tracking-wide uppercase">
                      ✅ Tư duy chuẩn SDET
                    </span>
                    <InlineCodeText text={ap.good} />
                  </div>
                </div>
                <div className="border-t border-gray-200 bg-[#f6f8fa] px-4 py-3 text-[0.9rem] text-gray-700 dark:border-zinc-700 dark:bg-[#18191a] dark:text-zinc-300">
                  <strong>🔍 Bản chất kỹ thuật:</strong> <InlineCodeText text={ap.reason} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bước 4: Interview Q&A */}
        <section id="sec-step4" className="mb-9 scroll-mt-20">
          <h2 className="mb-3 flex flex-wrap items-center gap-2.5 border-b border-gray-200 pb-2.5 text-xl font-bold dark:border-[#2b2d30]">
            <span className="rounded bg-[#2ead33] px-2.5 py-0.5 text-xs font-bold text-white uppercase">Bước 4</span>
            <span>Câu Trả Lời Phỏng Vấn Mẫu Ăn Điểm 10/10</span>
          </h2>
          <p className="mb-3 text-sm text-gray-500 dark:text-zinc-400">
            Mẹo ôn tập: Tự nhẩm trả lời thành tiếng trước khi bấm mở xem đáp án mẫu.
          </p>

          <div className="space-y-3.5">
            {t.interviewQA.map((qa, i) => {
              const qaKey = `${lesson.id}-${i}`;
              const isOpen = Boolean(revealedQA[qaKey]);
              return (
                <div
                  key={qaKey}
                  className="rounded-lg border border-gray-300 bg-[#f6f8fa] p-4 dark:border-zinc-700 dark:bg-[#18191a]"
                >
                  <div className="mb-3 text-[0.98rem] leading-[1.65] font-bold">
                    ❓ Câu hỏi {i + 1}: <InlineCodeText text={qa.q} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setRevealedQA((prev) => ({ ...prev, [qaKey]: !isOpen }))}
                    className="min-h-[36px] rounded-md bg-[#2ead33] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#248f28]"
                  >
                    {isOpen ? 'Ẩn câu trả lời' : 'Hiện câu trả lời mẫu'}
                  </button>
                  {isOpen ? (
                    <div className="mt-3 border-t border-dashed border-gray-300 pt-3 text-[0.95rem] leading-[1.78] text-gray-700 dark:border-zinc-700 dark:text-zinc-300">
                      <strong>💬 Trả lời mẫu ghi điểm:</strong>
                      <br />
                      <InlineCodeText text={qa.a} />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        {/* Personal Notes */}
        <section id="sec-notes" className="mb-9 scroll-mt-20">
          <h2 className="mb-3 border-b border-gray-200 pb-2 text-xl font-bold dark:border-[#2b2d30]">
            📝 Ghi Chú Riêng Của Tôi ({lesson.id})
          </h2>
          <textarea
            id="personal-note-input"
            value={personalNote}
            onChange={(e) => onChangeNote(e.target.value)}
            placeholder={`Gõ tóm tắt theo ý hiểu của riêng bạn hoặc câu chuyện dự án liên quan tới ${lesson.id}... (Tự động lưu trên trình duyệt)`}
            className="min-h-[96px] w-full rounded-lg border border-gray-300 bg-[#f6f8fa] p-3.5 text-[0.93rem] leading-[1.65] outline-none focus:border-[#2ead33] dark:border-zinc-700 dark:bg-[#18191a]"
          />
          <div className="mt-1 text-xs text-gray-500 dark:text-zinc-400">
            {personalNote ? '✓ Đã lưu tự động vào thiết bị này' : 'Tự động lưu ngay khi bạn gõ.'}
          </div>
        </section>

        {/* Pagination Footer */}
        <div className="mt-10 grid grid-cols-1 gap-3.5 border-t border-gray-200 pt-6 sm:grid-cols-2 dark:border-[#2b2d30]">
          {prevLesson ? (
            <button
              type="button"
              onClick={() => onJumpLesson(prevLesson.id)}
              className="rounded-lg border border-gray-300 bg-white p-4 text-left transition-colors hover:border-[#2ead33] hover:text-[#2ead33] dark:border-zinc-700 dark:bg-[#242526]"
            >
              <div className="text-xs text-gray-500 dark:text-zinc-400">← Bài trước</div>
              <div className="mt-1 text-[0.93rem] font-bold">
                {prevLesson.id} — {prevLesson.title}
              </div>
            </button>
          ) : (
            <div />
          )}

          {nextLesson ? (
            <button
              type="button"
              onClick={() => onJumpLesson(nextLesson.id)}
              className="rounded-lg border border-gray-300 bg-white p-4 text-left transition-colors hover:border-[#2ead33] hover:text-[#2ead33] sm:text-right dark:border-zinc-700 dark:bg-[#242526]"
            >
              <div className="text-xs text-gray-500 dark:text-zinc-400">Bài tiếp theo →</div>
              <div className="mt-1 text-[0.93rem] font-bold">
                {nextLesson.id} — {nextLesson.title}
              </div>
            </button>
          ) : (
            <div />
          )}
        </div>
      </article>

      {/* Right Table of Contents (Wide Desktop >= xl) */}
      <aside
        id="lesson-toc"
        aria-label="Mục lục trên trang này"
        className="sticky top-[60px] hidden h-[calc(100vh-60px)] w-[220px] overflow-y-auto border-l border-gray-200 px-3.5 pt-9 pb-6 text-[13px] xl:block dark:border-[#2b2d30]"
      >
        <div className="mb-2.5 text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
          Trên trang này
        </div>
        <div className="space-y-1">
          {tocItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="block border-l-2 border-gray-200 py-1 pl-2.5 leading-snug text-gray-600 hover:border-l-[#2ead33] hover:text-[#2ead33] dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-l-[#45ba4b] dark:hover:text-[#45ba4b]"
            >
              {item.label}
            </a>
          ))}
        </div>
      </aside>
    </>
  );
}
