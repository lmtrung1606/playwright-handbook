'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Lightbulb,
  Lock,
  RotateCcw,
  Star,
  Terminal,
  XCircle,
} from 'lucide-react';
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
  isUnlocked: boolean;
  isSelfCompleted: boolean;
  completedAt?: string | null;
  isCodeMastered: boolean;
  onToggleComplete: () => void;
  onRequireAuth: () => void;
  userEmail?: string | null;
}

function getLevelLabel(level: LessonLevel) {
  if (level === 'junior') return 'Junior Core';
  if (level === 'middle') return 'Middle';
  return 'Senior';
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
  isUnlocked,
  isSelfCompleted,
  completedAt,
  isCodeMastered,
  onToggleComplete,
  onRequireAuth,
  userEmail,
}: HandbookViewProps) {
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [revealedQA, setRevealedQA] = useState<Record<string, boolean>>({});

  const t = lesson.deepTheory;
  const isLessonCompleted = lesson.status === 'mastered' || isSelfCompleted || isCodeMastered;

  const statusMeta = !isUnlocked
    ? {
        label: 'Bài xem thử miễn phí',
        isDone: false,
        cls: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-200',
      }
    : isLessonCompleted
      ? {
          label: isCodeMastered ? 'Mastered (Code + Lý thuyết)' : 'Đã hoàn thành',
          isDone: true,
          cls: 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200',
        }
      : lesson.status === 'theory_done' || lesson.status === 'code_passed'
        ? {
            label: 'Đang học',
            isDone: false,
            cls: 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200',
          }
        : {
            label: 'Chưa hoàn thành',
            isDone: false,
            cls: 'border-gray-200 bg-gray-100 text-gray-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400',
          };

  const tocItems = [
    { id: 'sec-hero', label: 'Tổng quan & Từ khóa' },
    ...(lesson.myReport ? [{ id: 'sec-report', label: 'Report kết quả của tôi' }] : []),
    { id: 'sec-step1', label: 'Bước 1 · Bản chất' },
    { id: 'sec-step2', label: 'Bước 2 · Giải phẫu Code' },
    { id: 'sec-step3', label: 'Bước 3 · Đúng vs Sai' },
    { id: 'sec-step4', label: 'Bước 4 · Câu hỏi phỏng vấn' },
    { id: 'sec-complete', label: 'Hoàn thành bài học' },
    { id: 'sec-notes', label: 'Ghi chú riêng' },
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

  const handleCompleteClick = () => {
    if (!isUnlocked) {
      onRequireAuth();
      return;
    }
    if (isCodeMastered) return;
    onToggleComplete();
  };

  return (
    <>
      <article className="mx-auto w-full max-w-[880px] min-w-0 px-4 pt-6 pb-28 sm:px-8 lg:pt-9 xl:px-11">
        {/* Hero */}
        <div id="sec-hero" className="mb-7 scroll-mt-20 border-b border-gray-200/80 pb-6 dark:border-[#2b2d30]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-emerald-200 bg-emerald-50/80 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                Chặng {stage.number} · {stage.title}
              </span>
              <span className="rounded-md border border-gray-200 bg-gray-100/80 px-2.5 py-0.5 text-xs font-semibold text-gray-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                {getLevelLabel(lesson.level)}
              </span>
            </div>
            <span
              id="lesson-status-pill"
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.cls}`}
            >
              {statusMeta.isDone ? <Check className="h-3 w-3" strokeWidth={2.5} /> : null}
              {statusMeta.label}
            </span>
          </div>

          <h1 className="lesson-title mb-3 text-2xl leading-[1.32] font-bold tracking-tight break-words sm:text-[1.85rem]">
            {lesson.id} — {lesson.title}
          </h1>

          <p className="mb-4 text-[1.01rem] leading-[1.75] text-gray-600 dark:text-zinc-300">
            <InlineCodeText text={lesson.oneLiner} />
          </p>

          <div className="mb-5 flex flex-wrap gap-1.5">
            {lesson.keywords.map((kw) => (
              <span
                key={kw}
                className="rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1 font-mono text-xs text-gray-700 break-all sm:break-normal dark:border-zinc-700 dark:bg-zinc-800/90 dark:text-zinc-200"
              >
                {kw}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              id="toggle-complete-hero-btn"
              onClick={handleCompleteClick}
              disabled={isUnlocked && isCodeMastered}
              className={`inline-flex min-h-[38px] items-center gap-2 rounded-md px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                isLessonCompleted && isUnlocked
                  ? 'border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100/70 disabled:cursor-default dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200'
                  : 'bg-[#2ead33] text-white hover:bg-[#248f28]'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" strokeWidth={1.9} />
              <span>
                {!isUnlocked
                  ? 'Đăng nhập để lưu hoàn thành'
                  : isCodeMastered
                    ? `Đã Mastered bài ${lesson.id}`
                    : isLessonCompleted
                      ? `Đã hoàn thành ${lesson.id}`
                      : `Đánh dấu hoàn thành ${lesson.id}`}
              </span>
            </button>

            <button
              type="button"
              id="copy-learn-prompt-btn"
              onClick={handleCopyPrompt}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-gray-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-50 dark:border-zinc-700 dark:bg-[#242526] dark:text-gray-200"
            >
              {copiedPrompt ? (
                <>
                  <Check className="h-4 w-4 text-[#2ead33]" strokeWidth={2} />
                  <span>Đã copy lệnh học</span>
                </>
              ) : (
                <>
                  <Terminal className="h-4 w-4" strokeWidth={1.75} />
                  <span>Copy lệnh thực hành {lesson.id}</span>
                </>
              )}
            </button>

            <button
              type="button"
              id="toggle-star-btn"
              onClick={() => (isUnlocked ? onToggleStar() : onRequireAuth())}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                isStarred && isUnlocked
                  ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50 dark:border-zinc-700 dark:bg-[#242526] dark:text-gray-200'
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${isStarred && isUnlocked ? 'fill-amber-400 text-amber-500' : 'text-gray-400'}`}
                strokeWidth={1.75}
              />
              <span>{isStarred && isUnlocked ? 'Đã lưu ôn kỹ' : 'Lưu cần ôn kỹ'}</span>
            </button>
          </div>
        </div>

        {/* Personal Lesson Report */}
        {lesson.myReport ? (
          <div
            id="sec-report"
            className="mb-8 scroll-mt-20 rounded-lg border border-emerald-200 border-l-4 border-l-[#2ead33] bg-emerald-50/60 p-5 dark:border-emerald-500/30 dark:border-l-[#45ba4b] dark:bg-emerald-500/10"
          >
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-emerald-950 dark:text-emerald-200">
              <Award className="h-4 w-4 text-[#2ead33] dark:text-[#45ba4b]" strokeWidth={2} />
              <span>Report Kết Quả Thực Hành Code ({lesson.id})</span>
            </h2>
            <div className="mb-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-md border border-gray-200/80 bg-white p-3 dark:border-zinc-700 dark:bg-[#242526]">
                <div className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
                  Điểm Hỏi Xoáy Phỏng Vấn
                </div>
                <div className="mt-1 text-[15px] font-bold">{lesson.myReport.interviewScore}</div>
              </div>
              <div className="rounded-md border border-gray-200/80 bg-white p-3 dark:border-zinc-700 dark:bg-[#242526]">
                <div className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
                  Kết Quả Chạy Playwright
                </div>
                <div className="mt-1 text-[15px] font-bold">{lesson.myReport.testRunSummary}</div>
              </div>
              <div className="rounded-md border border-gray-200/80 bg-white p-3 dark:border-zinc-700 dark:bg-[#242526]">
                <div className="text-[11px] font-semibold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
                  Hoàn Thành Lúc
                </div>
                <div className="mt-1 text-[15px] font-bold">{lesson.myReport.completedAt}</div>
              </div>
            </div>
            <p className="mb-1.5 text-[0.93rem]">
              <strong>Đúc kết cá nhân:</strong> <InlineCodeText text={lesson.myReport.yourTakeaway} />
            </p>
            <p className="text-xs text-gray-600 dark:text-zinc-400">
              File bài làm:{' '}
              <code className="rounded border border-gray-200 bg-white px-1.5 py-0.5 font-mono dark:border-zinc-700 dark:bg-zinc-800">
                {lesson.myReport.exerciseFile}
              </code>
            </p>
          </div>
        ) : null}

        {/* Bước 1: Mental Model */}
        <section id="sec-step1" className="mb-9 scroll-mt-20">
          <h2 className="mb-4 flex flex-wrap items-center gap-2.5 border-b border-gray-200/80 pb-2.5 text-xl font-bold dark:border-[#2b2d30]">
            <span className="rounded bg-[#2ead33] px-2 py-0.5 text-[11px] font-bold tracking-wide text-white uppercase">
              Bước 1
            </span>
            <span>Hiểu Bản Chất Cực Dễ (Mental Model)</span>
          </h2>

          <div className="mb-5 rounded-r-lg border-l-4 border-l-[#2ead33] bg-emerald-50/70 px-4 py-3.5 text-[0.95rem] leading-[1.78] text-gray-800 dark:border-l-[#45ba4b] dark:bg-emerald-500/10 dark:text-zinc-200">
            <span className="mb-1 flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-800 uppercase dark:text-emerald-300">
              <Lightbulb className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              <span>Ví dụ liên tưởng dễ nhớ</span>
            </span>
            <InlineCodeText text={t.analogy} />
          </div>

          {t.whyItMatters.length > 0 ? (
            <div className="mb-4">
              <strong className="text-[0.95rem]">Vì sao kiến thức này quan trọng khi đi làm &amp; phỏng vấn?</strong>
              <ul className="mt-1.5 list-disc space-y-1.5 pl-5 text-[0.94rem] text-gray-700 dark:text-zinc-300">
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
                className="min-w-0 rounded-lg border border-gray-200/80 border-l-[3px] border-l-[#2ead33] bg-[#f8f9fb] p-3.5 sm:px-4 dark:border-[#2b2d30] dark:border-l-[#45ba4b] dark:bg-[#18191a]"
              >
                <div className="mb-1 text-[0.97rem] font-bold">
                  <InlineCodeText text={m.term} />
                </div>
                <p className="m-0 text-[0.93rem] leading-[1.72] text-gray-600 dark:text-zinc-300">
                  <InlineCodeText text={m.detail} />
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bước 2: Code Walkthrough */}
        <section id="sec-step2" className="mb-9 scroll-mt-20">
          <h2 className="mb-3 flex flex-wrap items-center gap-2.5 border-b border-gray-200/80 pb-2.5 text-xl font-bold dark:border-[#2b2d30]">
            <span className="rounded bg-[#2ead33] px-2 py-0.5 text-[11px] font-bold tracking-wide text-white uppercase">
              Bước 2
            </span>
            <span>Giải Phẫu Cú Pháp &amp; Code Thực Tế</span>
          </h2>
          <p className="mb-3 text-[0.94rem] text-gray-600 dark:text-zinc-300">
            <InlineCodeText text={t.codeWalkthrough.caption} />
          </p>

          <div className="max-w-full overflow-hidden rounded-lg border border-gray-200 bg-[#1e2127] dark:border-zinc-700 dark:bg-[#121316]">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#282c34] px-3.5 py-2 text-xs font-medium text-slate-300 dark:bg-[#1e2025]">
              <span className="font-mono">Playwright {playwrightVersion} · TypeScript</span>
              <button
                type="button"
                id="copy-code-btn"
                onClick={handleCopyCode}
                className="inline-flex shrink-0 items-center gap-1.5 rounded border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-100 hover:border-[#45ba4b] hover:bg-[#2ead33]/25"
              >
                {copiedCode ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" strokeWidth={2} />
                    <span>Đã copy</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Copy code</span>
                  </>
                )}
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
          <h2 className="mb-4 flex flex-wrap items-center gap-2.5 border-b border-gray-200/80 pb-2.5 text-xl font-bold dark:border-[#2b2d30]">
            <span className="rounded bg-[#2ead33] px-2 py-0.5 text-[11px] font-bold tracking-wide text-white uppercase">
              Bước 3
            </span>
            <span>Đối Chiếu ĐÚNG vs SAI (Tránh Bẫy Phỏng Vấn)</span>
          </h2>

          <div className="space-y-4">
            {t.antiPatterns.map((ap, i) => (
              <div key={i} className="overflow-hidden rounded-lg border border-gray-200 dark:border-zinc-700">
                <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="border-b border-gray-200 bg-rose-50/70 p-4 text-[0.92rem] leading-[1.68] text-rose-950 md:border-r md:border-b-0 dark:border-zinc-700 dark:bg-rose-500/10 dark:text-rose-200">
                    <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wide text-rose-700 uppercase dark:text-rose-300">
                      <XCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                      <span>Cách làm sai / Dễ bị trừ điểm</span>
                    </span>
                    <InlineCodeText text={ap.bad} />
                  </div>
                  <div className="bg-emerald-50/70 p-4 text-[0.92rem] leading-[1.68] text-emerald-950 dark:bg-emerald-500/10 dark:text-emerald-200">
                    <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wide text-emerald-800 uppercase dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
                      <span>Tư duy chuẩn SDET</span>
                    </span>
                    <InlineCodeText text={ap.good} />
                  </div>
                </div>
                <div className="border-t border-gray-200/80 bg-[#f8f9fb] px-4 py-3 text-[0.89rem] text-gray-700 dark:border-zinc-700 dark:bg-[#18191a] dark:text-zinc-300">
                  <strong className="text-gray-900 dark:text-gray-100">Bản chất kỹ thuật:</strong>{' '}
                  <InlineCodeText text={ap.reason} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bước 4: Interview Q&A */}
        <section id="sec-step4" className="mb-9 scroll-mt-20">
          <h2 className="mb-3 flex flex-wrap items-center gap-2.5 border-b border-gray-200/80 pb-2.5 text-xl font-bold dark:border-[#2b2d30]">
            <span className="rounded bg-[#2ead33] px-2 py-0.5 text-[11px] font-bold tracking-wide text-white uppercase">
              Bước 4
            </span>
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
                  className="rounded-lg border border-gray-200 bg-[#f8f9fb] p-4 dark:border-zinc-700 dark:bg-[#18191a]"
                >
                  <div className="mb-3 text-[0.97rem] leading-[1.65] font-semibold">
                    <span className="mr-1.5 font-mono text-xs font-bold text-[#2ead33] uppercase dark:text-[#45ba4b]">
                      Q{i + 1}.
                    </span>
                    <InlineCodeText text={qa.q} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setRevealedQA((prev) => ({ ...prev, [qaKey]: !isOpen }))}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1 text-xs font-semibold text-gray-800 hover:border-[#2ead33] hover:text-[#2ead33] dark:border-zinc-600 dark:bg-[#242526] dark:text-gray-200"
                  >
                    <span>{isOpen ? 'Ẩn câu trả lời' : 'Hiện câu trả lời mẫu'}</span>
                    {isOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.75} />
                    )}
                  </button>
                  {isOpen ? (
                    <div className="mt-3 border-t border-gray-200 pt-3 text-[0.94rem] leading-[1.78] text-gray-700 dark:border-zinc-700 dark:text-zinc-300">
                      <strong className="text-gray-900 dark:text-gray-100">Trả lời mẫu ghi điểm:</strong>
                      <br />
                      <InlineCodeText text={qa.a} />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        {/* Lesson Completion Checkpoint Card */}
        <section
          id="sec-complete"
          className={`mb-9 scroll-mt-20 rounded-xl border p-5 transition-colors ${
            isLessonCompleted && isUnlocked
              ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-500/10'
              : 'border-gray-200 bg-[#f8f9fb] dark:border-zinc-700 dark:bg-[#18191a]'
          }`}
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold">
                {isLessonCompleted && isUnlocked
                  ? `Bạn đã hoàn thành bài ${lesson.id}`
                  : `Xác nhận nắm vững bài ${lesson.id}`}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-gray-600 dark:text-zinc-400">
                {!isUnlocked
                  ? 'Đăng nhập bằng Gmail và nhận phê duyệt từ Admin để lưu trạng thái hoàn thành bài học trên mọi thiết bị.'
                  : isLessonCompleted
                    ? completedAt
                      ? `Đã lưu vào hồ sơ Gmail (${userEmail}) lúc ${new Date(completedAt).toLocaleString('vi-VN')}.`
                      : 'Bài học này đã được ghi nhận hoàn thành trong lộ trình của bạn.'
                    : 'Trước khi bấm hoàn thành, hãy chắc chắn bạn đã tự diễn đạt trôi chảy các câu hỏi phỏng vấn ở Bước 4 mà không cần nhìn đáp án.'}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {!isUnlocked ? (
                <button
                  type="button"
                  id="mark-lesson-complete-btn"
                  onClick={onRequireAuth}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#2ead33] px-4 py-2 text-xs font-semibold text-white hover:bg-[#248f28]"
                >
                  <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Đăng nhập để hoàn thành</span>
                </button>
              ) : isLessonCompleted ? (
                <>
                  {!isCodeMastered ? (
                    <button
                      type="button"
                      id="mark-lesson-complete-btn"
                      onClick={onToggleComplete}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3.5 py-2 text-xs font-medium text-gray-700 hover:border-gray-300 hover:bg-gray-50 dark:border-zinc-700 dark:bg-[#242526] dark:text-zinc-200"
                    >
                      <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Đánh dấu cần học lại</span>
                    </button>
                  ) : null}
                  {nextLesson ? (
                    <button
                      type="button"
                      onClick={() => onJumpLesson(nextLesson.id)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2ead33] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#248f28]"
                    >
                      <span>Học tiếp {nextLesson.id}</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  ) : null}
                </>
              ) : (
                <button
                  type="button"
                  id="mark-lesson-complete-btn"
                  onClick={onToggleComplete}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#2ead33] px-4 py-2 text-xs font-semibold text-white hover:bg-[#248f28]"
                >
                  <CheckCircle2 className="h-4 w-4" strokeWidth={1.9} />
                  <span>Đánh dấu hoàn thành bài {lesson.id}</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Personal Notes */}
        <section id="sec-notes" className="mb-9 scroll-mt-20">
          <h2 className="mb-3 border-b border-gray-200/80 pb-2 text-lg font-bold dark:border-[#2b2d30]">
            Ghi Chú Riêng Của Tôi ({lesson.id})
          </h2>
          {isUnlocked ? (
            <>
              <textarea
                id="personal-note-input"
                value={personalNote}
                onChange={(e) => onChangeNote(e.target.value)}
                placeholder={`Gõ tóm tắt theo ý hiểu của riêng bạn hoặc ví dụ dự án liên quan tới ${lesson.id}...`}
                className="min-h-[96px] w-full rounded-lg border border-gray-200 bg-[#f8f9fb] p-3.5 text-[0.93rem] leading-[1.65] outline-none focus:border-[#2ead33] dark:border-zinc-700 dark:bg-[#18191a]"
              />
              <div className="mt-1 text-xs text-gray-500 dark:text-zinc-400">
                {personalNote
                  ? `Đã đồng bộ tự động vào tài khoản ${userEmail}`
                  : `Tự động lưu theo tài khoản ${userEmail} ngay khi bạn gõ.`}
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 bg-[#f8f9fb] p-4 text-xs text-gray-600 dark:border-zinc-700 dark:bg-[#18191a] dark:text-zinc-400">
              <span>Đăng nhập bằng Gmail để viết ghi chú cá nhân cho từng bài và đồng bộ giữa các thiết bị.</span>
              <button
                type="button"
                onClick={onRequireAuth}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-gray-300 bg-white px-3 py-1.5 font-semibold text-gray-800 hover:border-[#2ead33] hover:text-[#2ead33] dark:border-zinc-600 dark:bg-[#242526] dark:text-gray-200"
              >
                <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Mở khóa ghi chú</span>
              </button>
            </div>
          )}
        </section>

        {/* Pagination Footer */}
        <div className="mt-10 grid grid-cols-1 gap-3.5 border-t border-gray-200/80 pt-6 sm:grid-cols-2 dark:border-[#2b2d30]">
          {prevLesson ? (
            <button
              type="button"
              onClick={() => onJumpLesson(prevLesson.id)}
              className="group rounded-lg border border-gray-200 bg-white p-4 text-left transition-colors hover:border-[#2ead33] dark:border-zinc-700 dark:bg-[#242526]"
            >
              <div className="inline-flex items-center gap-1 text-xs text-gray-500 group-hover:text-[#2ead33] dark:text-zinc-400">
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Bài trước</span>
              </div>
              <div className="mt-1 text-[0.93rem] font-semibold group-hover:text-[#2ead33]">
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
              className="group rounded-lg border border-gray-200 bg-white p-4 text-left transition-colors hover:border-[#2ead33] sm:text-right dark:border-zinc-700 dark:bg-[#242526]"
            >
              <div className="inline-flex items-center gap-1 text-xs text-gray-500 group-hover:text-[#2ead33] sm:justify-end dark:text-zinc-400">
                <span>{!isUnlocked && nextLesson.id !== 'C01' ? 'Mở khóa bài tiếp theo' : 'Bài tiếp theo'}</span>
                {!isUnlocked && nextLesson.id !== 'C01' ? (
                  <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
                ) : (
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
              </div>
              <div className="mt-1 text-[0.93rem] font-semibold group-hover:text-[#2ead33]">
                {nextLesson.id} — {nextLesson.title}
              </div>
            </button>
          ) : (
            <div />
          )}
        </div>
      </article>

      <aside
        id="lesson-toc"
        aria-label="Mục lục trên trang này"
        className="sticky top-[60px] hidden h-[calc(100vh-60px)] w-[216px] overflow-y-auto border-l border-gray-200/80 px-3.5 pt-9 pb-6 text-[13px] xl:block dark:border-[#2b2d30]"
      >
        <div className="mb-2.5 text-[11px] font-semibold tracking-wider text-gray-400 uppercase dark:text-zinc-500">
          Trên trang này
        </div>
        <div className="space-y-1">
          {tocItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="block border-l-2 border-gray-200 py-1 pl-2.5 leading-snug text-gray-600 hover:border-l-[#2ead33] hover:text-[#2ead33] dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-l-[#45ba4b] dark:hover:text-[#45ba4b]"
            >
              {item.label}
            </a>
          ))}
        </div>
      </aside>
    </>
  );
}
