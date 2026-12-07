'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bug,
  CheckCircle2,
  HelpCircle,
  Layers,
  RotateCcw,
} from 'lucide-react';
import type { Lesson, LessonLevel, QuizChallenge } from '@/types/study';
import { HighlightedCode, InlineCodeText } from '@/lib/highlight';

interface PracticeViewProps {
  lessons: Lesson[];
  quizzes: QuizChallenge[];
  flashcardRatings: Record<string, 'hard' | 'medium' | 'easy'>;
  onRateFlashcard: (key: string, rating: 'hard' | 'medium' | 'easy') => void;
  quizAnswers: Record<string, { selectedIndex: number; correct: boolean }>;
  onAnswerQuiz: (quizId: string, selectedIndex: number, correct: boolean) => void;
  onResetQuiz: () => void;
  onOpenLesson: (lessonId: string) => void;
  fcFlipped: boolean;
  onToggleFlip: () => void;
  onResetFlip: () => void;
}

export function PracticeView({
  lessons,
  quizzes,
  flashcardRatings,
  onRateFlashcard,
  quizAnswers,
  onAnswerQuiz,
  onResetQuiz,
  onOpenLesson,
  fcFlipped,
  onToggleFlip,
  onResetFlip,
}: PracticeViewProps) {
  const [mode, setMode] = useState<'flashcards' | 'quiz'>('flashcards');
  const [fcFilter, setFcFilter] = useState<'junior' | 'all' | 'hard_only'>('junior');
  const [fcIndex, setFcIndex] = useState(0);
  const [qLevel, setQLevel] = useState<'all' | LessonLevel>('all');

  const allCards = useMemo(() => {
    const out: {
      key: string;
      lessonId: string;
      level: LessonLevel;
      keywords: string[];
      question: string;
      answer: string;
    }[] = [];
    for (const lesson of lessons) {
      lesson.deepTheory.interviewQA.forEach((qa, i) => {
        out.push({
          key: `${lesson.id}-Q${i + 1}`,
          lessonId: lesson.id,
          level: lesson.level,
          keywords: lesson.keywords,
          question: qa.q,
          answer: qa.a,
        });
      });
    }
    return out;
  }, [lessons]);

  const filteredCards = useMemo(() => {
    return allCards.filter((c) => {
      if (fcFilter === 'junior') return c.level === 'junior';
      if (fcFilter === 'hard_only') return flashcardRatings[c.key] === 'hard';
      return true;
    });
  }, [allCards, fcFilter, flashcardRatings]);

  const safeIndex = filteredCards.length > 0 ? fcIndex % filteredCards.length : 0;
  const currentCard = filteredCards[safeIndex] || null;
  const hardCount = allCards.filter((c) => flashcardRatings[c.key] === 'hard').length;
  const easyCount = allCards.filter((c) => flashcardRatings[c.key] === 'easy').length;

  const filteredQuizzes = quizzes.filter((q) => (qLevel === 'all' ? true : q.level === qLevel));
  const answeredCount = filteredQuizzes.filter((q) => quizAnswers[q.id] !== undefined).length;
  const correctCount = filteredQuizzes.filter((q) => quizAnswers[q.id]?.correct).length;

  return (
    <div id="view-practice" className="mx-auto max-w-[1100px] px-4 pt-6 pb-28 sm:px-7 lg:pt-9">
      <div className="mb-5">
        <h1 className="mb-1.5 text-2xl font-bold tracking-tight sm:text-[1.6rem]">
          Trạm Luyện Phản Xạ Phỏng Vấn Chủ Động
        </h1>
        <p className="text-sm text-gray-600 dark:text-zinc-400">
          Chuyển từ đọc hiểu thụ động sang phản xạ nói thành tiếng trong 30 giây và nhìn thấu lỗi code Playwright.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode('flashcards')}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-md border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
            mode === 'flashcards'
              ? 'border-[#2ead33] bg-[#2ead33] text-white'
              : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50 dark:border-zinc-700 dark:bg-[#242526] dark:text-gray-200'
          }`}
        >
          <Layers className="h-4 w-4" strokeWidth={1.75} />
          <span>Flashcards Lật Thẻ ({allCards.length} câu)</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('quiz')}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-md border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
            mode === 'quiz'
              ? 'border-[#2ead33] bg-[#2ead33] text-white'
              : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50 dark:border-zinc-700 dark:bg-[#242526] dark:text-gray-200'
          }`}
        >
          <Bug className="h-4 w-4" strokeWidth={1.75} />
          <span>Quiz &amp; Soi Bug Code ({quizzes.length} thử thách)</span>
        </button>
      </div>

      {mode === 'flashcards' ? (
        <div className="mx-auto max-w-[740px]">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'junior', label: 'Trọng tâm Junior' },
                  { id: 'all', label: `Tất cả (${allCards.length})` },
                  { id: 'hard_only', label: `Cần ôn lại (${hardCount})` },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => {
                    setFcFilter(pill.id);
                    setFcIndex(0);
                    onResetFlip();
                  }}
                  className={`rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
                    fcFilter === pill.id
                      ? 'border-[#2ead33] bg-[#2ead33] text-white'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50 dark:border-zinc-700 dark:bg-[#242526] dark:text-zinc-300'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-gray-500 dark:text-zinc-400">
              Đã thuộc làu: <strong>{easyCount}</strong> thẻ
            </span>
          </div>

          {currentCard ? (
            <>
              <div
                id="flashcard-flip-box"
                role="button"
                tabIndex={0}
                onClick={onToggleFlip}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onToggleFlip();
                }}
                className="flex min-h-[260px] cursor-pointer flex-col justify-between rounded-xl border border-gray-200 border-t-4 border-t-[#2ead33] bg-white p-5 transition-colors hover:border-[#2ead33] sm:p-7 dark:border-zinc-700 dark:border-t-[#45ba4b] dark:bg-[#242526]"
              >
                <div>
                  <div className="mb-3.5 flex items-center justify-between gap-2">
                    <span className="rounded-md border border-emerald-200 bg-emerald-50/80 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                      {currentCard.lessonId} · {currentCard.level.toUpperCase()}
                    </span>
                    <span className="font-mono text-xs text-gray-500 dark:text-zinc-400">
                      {safeIndex + 1} / {filteredCards.length}
                    </span>
                  </div>

                  <div className="mb-3 text-lg leading-[1.6] font-bold">
                    <InlineCodeText text={currentCard.question} />
                  </div>

                  {fcFlipped ? (
                    <div className="mt-4 border-t border-gray-200 pt-4 dark:border-zinc-700">
                      <div className="mb-2.5">
                        <span className="text-xs font-bold tracking-wider text-[#2ead33] uppercase dark:text-[#45ba4b]">
                          Từ khóa tiếng Anh cần bật ra:
                        </span>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {currentCard.keywords.map((k) => (
                            <span
                              key={k}
                              className="rounded border border-gray-200 bg-gray-50 px-2 py-0.5 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-800"
                            >
                              {k}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="text-[0.95rem] leading-[1.75] text-gray-700 dark:text-zinc-300">
                        <strong className="text-gray-900 dark:text-gray-100">Đáp án mẫu:</strong>{' '}
                        <InlineCodeText text={currentCard.answer} />
                      </div>
                    </div>
                  ) : (
                    <p className="mt-8 text-sm text-gray-500 dark:text-zinc-400">
                      Chạm vào thẻ (hoặc nhấn phím <code className="rounded border px-1.5 py-0.5 font-mono text-xs">Space</code>) để xem đáp án đối chiếu.
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => {
                    onRateFlashcard(currentCard.key, 'hard');
                    onResetFlip();
                    setFcIndex((i) => i + 1);
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-500/30 dark:bg-[#242526] dark:text-rose-300"
                >
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  <span>Cần ôn lại</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRateFlashcard(currentCard.key, 'medium');
                    onResetFlip();
                    setFcIndex((i) => i + 1);
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-50 dark:border-amber-500/30 dark:bg-[#242526] dark:text-amber-300"
                >
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span>Hơi ngập ngừng</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRateFlashcard(currentCard.key, 'easy');
                    onResetFlip();
                    setFcIndex((i) => i + 1);
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-emerald-300 bg-white px-3 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 dark:border-emerald-500/30 dark:bg-[#242526] dark:text-emerald-300"
                >
                  <span className="h-2 w-2 rounded-full bg-[#2ead33]" />
                  <span>Thuộc làu · Tiếp</span>
                </button>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetFlip();
                    setFcIndex((i) => (i - 1 + filteredCards.length) % filteredCards.length);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-gray-50 dark:border-zinc-700 dark:bg-[#242526]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Thẻ trước</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLesson(currentCard.lessonId)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-gray-50 dark:border-zinc-700 dark:bg-[#242526]"
                >
                  <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Mở bài {currentCard.lessonId}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetFlip();
                    setFcIndex((i) => (i + 1) % filteredCards.length);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-gray-50 dark:border-zinc-700 dark:bg-[#242526]"
                >
                  <span>Thẻ tiếp</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-600 dark:border-zinc-700 dark:bg-[#242526] dark:text-zinc-300">
              Không có thẻ nào trong danh sách &ldquo;Cần ôn lại&rdquo;. Hãy chọn bộ lọc Trọng tâm Junior hoặc Tất cả.
            </div>
          )}
        </div>
      ) : (
        /* Quiz & Spot the Bug */
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: `Tất cả (${quizzes.length})` },
                  { id: 'junior', label: 'Junior Core' },
                  { id: 'middle', label: 'Middle' },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setQLevel(pill.id)}
                  className={`rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
                    qLevel === pill.id
                      ? 'border-[#2ead33] bg-[#2ead33] text-white'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50 dark:border-zinc-700 dark:bg-[#242526] dark:text-zinc-300'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                Điểm: {correctCount}/{filteredQuizzes.length} (Đã làm {answeredCount})
              </span>
              <button
                type="button"
                onClick={onResetQuiz}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium hover:bg-gray-50 dark:border-zinc-700 dark:bg-[#242526]"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.75} />
                <span>Làm lại</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {filteredQuizzes.map((q, qIdx) => {
              const ans = quizAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5 dark:border-zinc-700 dark:bg-[#242526]"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50/80 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                      {q.type === 'spot_bug' ? (
                        <Bug className="h-3.5 w-3.5" strokeWidth={1.75} />
                      ) : (
                        <HelpCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                      )}
                      <span>
                        {q.type === 'spot_bug' ? 'Soi Bug Code' : 'Câu Hỏi Bản Chất'} · Bài {q.lessonId}
                      </span>
                    </span>
                    <span className="font-mono text-xs font-semibold text-gray-500 uppercase dark:text-zinc-400">
                      {q.level}
                    </span>
                  </div>

                  <div className="mb-3 text-base font-bold">
                    Câu {qIdx + 1}: <InlineCodeText text={q.question} />
                  </div>

                  {q.codeSnippet ? (
                    <div className="mb-3 max-w-full overflow-hidden rounded-lg border border-gray-200 bg-[#1e2127] dark:border-zinc-700 dark:bg-[#121316]">
                      <pre className="m-0 max-w-full overflow-x-auto p-3.5 font-mono text-[0.83rem] leading-[1.65] text-[#f8f8f2]">
                        <code>
                          <HighlightedCode code={q.codeSnippet} />
                        </code>
                      </pre>
                    </div>
                  ) : null}

                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      let styleCls =
                        'border-gray-200 bg-[#f8f9fb] text-gray-900 hover:border-[#2ead33] dark:border-zinc-700 dark:bg-[#18191a] dark:text-gray-100';
                      if (ans !== undefined) {
                        if (optIdx === q.correctIndex) {
                          styleCls =
                            'border-[#2ead33] bg-emerald-50 font-semibold text-emerald-950 dark:border-[#45ba4b] dark:bg-emerald-500/15 dark:text-emerald-200';
                        } else if (optIdx === ans.selectedIndex) {
                          styleCls =
                            'border-rose-300 bg-rose-50 text-rose-950 dark:border-rose-500 dark:bg-rose-500/15 dark:text-rose-200';
                        }
                      }
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          data-qid={q.id}
                          data-opt={optIdx}
                          onClick={() => onAnswerQuiz(q.id, optIdx, optIdx === q.correctIndex)}
                          className={`quiz-option block min-h-[44px] w-full rounded-lg border px-3.5 py-2.5 text-left text-[0.92rem] leading-[1.55] transition-colors ${styleCls}`}
                        >
                          <strong className="mr-1 font-mono">{String.fromCharCode(65 + optIdx)}.</strong>{' '}
                          <InlineCodeText text={opt} />
                        </button>
                      );
                    })}
                  </div>

                  {ans !== undefined ? (
                    <div className="mt-3 flex items-start gap-2 rounded-r-lg border-l-4 border-l-[#2ead33] bg-emerald-50/70 px-4 py-3 text-[0.92rem] text-gray-800 dark:border-l-[#45ba4b] dark:bg-emerald-500/10 dark:text-emerald-100">
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#2ead33] dark:text-[#45ba4b]" strokeWidth={2} />
                      <div>
                        <strong>{ans.correct ? 'Chính xác!' : 'Giải thích đáp án đúng:'}</strong>{' '}
                        <InlineCodeText text={q.explanation} />
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
