'use client';

import React from 'react';
import { ArrowRight, Check, Download, Upload } from 'lucide-react';
import type { LearnerLocalState, LearnerProfile, Lesson, Stage } from '@/types/study';
import { InlineCodeText } from '@/lib/highlight';

interface ReportViewProps {
  profile: LearnerProfile;
  stages: Stage[];
  lessons: Lesson[];
  quizTotal: number;
  localState: LearnerLocalState;
  onImportState: (next: LearnerLocalState) => void;
  onJumpLesson: (lessonId: string) => void;
  userEmail?: string | null;
}

export function ReportView({
  profile,
  stages,
  lessons,
  quizTotal,
  localState,
  onImportState,
  onJumpLesson,
  userEmail,
}: ReportViewProps) {
  const total = lessons.length;
  const mastered = lessons.filter((l) => l.status === 'mastered').length;
  const pct = total ? Math.round((mastered / total) * 100) : 0;

  const juniorList = lessons.filter((l) => l.level === 'junior');
  const juniorMastered = juniorList.filter((l) => l.status === 'mastered').length;
  const juniorPct = juniorList.length ? Math.round((juniorMastered / juniorList.length) * 100) : 0;

  const nextLesson =
    juniorList.find((l) => l.status !== 'mastered') || lessons.find((l) => l.status !== 'mastered') || lessons[0];

  const completedLessons = lessons.filter((l) => l.myReport || l.status === 'mastered');
  const easyFcCount = Object.values(localState.flashcardRatings).filter((v) => v === 'easy').length;
  const quizCorrect = Object.values(localState.quizAnswers).filter((v) => v.correct).length;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(localState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `playwright-handbook-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (typeof parsed !== 'object' || parsed === null) throw new Error('Invalid');
        onImportState({
          version: 2,
          completedLessons: parsed.completedLessons || {},
          starredLessons: parsed.starredLessons || {},
          personalNotes: parsed.personalNotes || {},
          flashcardRatings: parsed.flashcardRatings || {},
          quizAnswers: parsed.quizAnswers || {},
        });
      } catch {
        alert('File JSON không đúng định dạng sao lưu của Playwright Handbook.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div id="view-report" className="mx-auto max-w-[1100px] px-4 pt-6 pb-28 sm:px-7 lg:pt-9">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <h1 className="mb-1 text-2xl font-bold tracking-tight sm:text-[1.6rem]">
            Báo Cáo Tiến Độ &amp; Hồ Sơ Năng Lực Cá Nhân
          </h1>
          <p className="text-sm text-gray-600 dark:text-zinc-400">
            Tài khoản: <strong className="font-mono">{userEmail || profile.learnerName}</strong> · Mục tiêu:{' '}
            <strong>{profile.targetRole}</strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            id="export-state-btn"
            onClick={handleExport}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium hover:border-[#2ead33] hover:text-[#2ead33] dark:border-zinc-700 dark:bg-[#242526]"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Xuất dữ liệu (.json)</span>
          </button>
          <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium hover:border-[#2ead33] hover:text-[#2ead33] dark:border-zinc-700 dark:bg-[#242526]">
            <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Nhập dữ liệu (.json)</span>
            <input type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
          </label>
        </div>
      </div>

      {/* KPIs */}
      <div className="mb-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4.5 dark:border-zinc-700 dark:bg-[#242526]">
          <div className="text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
            Sẵn Sàng Phỏng Vấn Junior
          </div>
          <div className="my-1.5 text-2xl font-bold text-[#2ead33] dark:text-[#45ba4b]">
            {juniorMastered} / {juniorList.length}
          </div>
          <div className="text-xs text-gray-600 dark:text-zinc-300">
            Hoàn thành {juniorPct}% nhóm bài cốt lõi bắt buộc
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-zinc-800">
            <div className="h-full rounded-full bg-[#2ead33]" style={{ width: `${Math.max(juniorPct, 5)}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4.5 dark:border-zinc-700 dark:bg-[#242526]">
          <div className="text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
            Tổng Lộ Trình Junior -&gt; Senior
          </div>
          <div className="my-1.5 text-2xl font-bold">
            {mastered} / {total}
          </div>
          <div className="text-xs text-gray-600 dark:text-zinc-300">42/42 bài đã có sẵn lý thuyết chi tiết</div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-zinc-800">
            <div className="h-full rounded-full bg-[#2ead33]" style={{ width: `${Math.max(pct, 3)}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4.5 dark:border-zinc-700 dark:bg-[#242526]">
          <div className="text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
            Phản Xạ Flashcards &amp; Quiz
          </div>
          <div className="my-1.5 text-2xl font-bold">
            {easyFcCount} thẻ · {quizCorrect}/{quizTotal}
          </div>
          <div className="text-xs text-gray-600 dark:text-zinc-300">Thẻ thuộc làu &amp; câu Quiz Soi Bug đúng</div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4.5 dark:border-zinc-700 dark:bg-[#242526]">
          <div className="text-xs font-semibold tracking-wider text-gray-500 uppercase dark:text-zinc-400">
            Bài Học Tiếp Theo Đề Xuất
          </div>
          <div className="mt-2 font-mono text-xl font-bold">{nextLesson.id}</div>
          <div className="line-clamp-1 text-xs text-gray-600 dark:text-zinc-300">{nextLesson.title}</div>
          <button
            type="button"
            onClick={() => onJumpLesson(nextLesson.id)}
            className="mt-2.5 inline-flex items-center gap-1 rounded-md bg-[#2ead33] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#248f28]"
          >
            <span>Học ngay {nextLesson.id}</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <h2 className="mb-3.5 text-lg font-bold">Tiến Độ Theo 7 Chặng Kiến Thức</h2>
      <div className="mb-8 grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
        {stages.map((stage) => {
          const list = lessons.filter((l) => l.stageId === stage.id);
          const done = list.filter((l) => l.status === 'mastered').length;
          const spct = list.length ? Math.round((done / list.length) * 100) : 0;
          return (
            <div
              key={stage.id}
              className="rounded-xl border border-gray-200 bg-white p-4 dark:border-zinc-700 dark:bg-[#242526]"
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <strong className="text-[0.94rem]">
                  Chặng {stage.number} · {stage.title}
                </strong>
                <span className="font-mono text-xs font-bold text-[#2ead33] dark:text-[#45ba4b]">
                  {done}/{list.length}
                </span>
              </div>
              <p className="mb-2.5 text-xs text-gray-500 dark:text-zinc-400">{stage.subtitle}</p>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-zinc-800">
                <div className="h-full rounded-full" style={{ width: `${spct}%`, backgroundColor: stage.color }} />
              </div>
            </div>
          );
        })}
      </div>

      <h2 className="mb-3.5 text-lg font-bold">Danh Sách Bài Đã Hoàn Thành ({completedLessons.length})</h2>
      <div className="space-y-3">
        {completedLessons.map((l) => {
          const completedTs = localState.completedLessons[l.id];
          const completedLabel =
            l.myReport?.completedAt ||
            (completedTs ? new Date(completedTs).toLocaleDateString('vi-VN') : '');
          return (
            <div
              key={l.id}
              className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5 dark:border-zinc-700 dark:bg-[#242526]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-base">
                  {l.id} — {l.title}
                </strong>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-0.5 text-xs font-semibold text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200">
                  <Check className="h-3 w-3" strokeWidth={2.5} />
                  <span>{completedLabel ? `Hoàn thành · ${completedLabel}` : 'Hoàn thành'}</span>
                </span>
              </div>
              {l.myReport ? (
                <>
                  <p className="my-2 text-sm text-gray-600 dark:text-zinc-300">
                    <strong>Điểm phỏng vấn:</strong> {l.myReport.interviewScore} &nbsp;|&nbsp;{' '}
                    <strong>Kết quả Test:</strong> {l.myReport.testRunSummary}
                  </p>
                  <p className="m-0 text-sm">
                    <InlineCodeText text={l.myReport.yourTakeaway} />
                  </p>
                </>
              ) : null}
            </div>
          );
        })}

        {completedLessons.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500 dark:border-zinc-700 dark:bg-[#242526] dark:text-zinc-400">
            Bạn chưa đánh dấu hoàn thành bài học nào. Hãy bắt đầu từ Bài C01 và bấm hoàn thành sau khi nắm chắc Bước 4.
          </div>
        ) : null}
      </div>
    </div>
  );
}
