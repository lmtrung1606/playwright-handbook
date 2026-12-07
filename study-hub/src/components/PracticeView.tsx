'use client';

import React, { useMemo, useState } from 'react';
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
          ⚡ Trạm Luyện Phản Xạ Phỏng Vấn Chủ Động
        </h1>
        <p className="text-sm text-gray-600 dark:text-zinc-400">
          Chuyển từ đọc hiểu thụ động sang phản xạ nói thành tiếng trong 30 giây và nhìn thấu lỗi code Playwright.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode('flashcards')}
          className={`min-h-[40px] rounded-md border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
            mode === 'flashcards'
              ? 'border-[#2ead33] bg-[#2ead33] text-white'
              : 'border-gray-300 bg-white text-gray-800 hover:border-[#2ead33] dark:border-zinc-700 dark:bg-[#242526] dark:text-gray-100'
          }`}
        >
          🗂️ Flashcards Lật Thẻ ({allCards.length} câu)
        </button>
        <button
          type="button"
          onClick={() => setMode('quiz')}
          className={`min-h-[40px] rounded-md border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
            mode === 'quiz'
              ? 'border-[#2ead33] bg-[#2ead33] text-white'
              : 'border-gray-300 bg-white text-gray-800 hover:border-[#2ead33] dark:border-zinc-700 dark:bg-[#242526] dark:text-gray-100'
          }`}
        >
          🐛 Quiz &amp; Soi Bug Code ({quizzes.length} thử thách)
        </button>
      </div>

      {mode === 'flashcards' ? (
        <div className="mx-auto max-w-[740px]">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'junior', label: '🎯 Trọng tâm Junior' },
                  { id: 'all', label: `Tất cả (${allCards.length})` },
                  { id: 'hard_only', label: `🔴 Cần ôn lại (${hardCount})` },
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
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    fcFilter === pill.id
                      ? 'border-[#2ead33] bg-[#2ead33] text-white'
                      : 'border-gray-300 bg-white text-gray-600 dark:border-zinc-700 dark:bg-[#242526] dark:text-zinc-300'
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
                className="flex min-h-[260px] cursor-pointer flex-col justify-between rounded-xl border-2 border-gray-200 border-t-[5px] border-t-[#2ead33] bg-white p-5 shadow-xs transition-colors hover:border-[#2ead33] sm:p-7 dark:border-zinc-700 dark:border-t-[#45ba4b] dark:bg-[#242526]"
              >
                <div>
                  <div className="mb-3.5 flex items-center justify-between gap-2">
                    <span className="rounded-md border border-[#a6dfa8] bg-[#eaf7eb] px-2.5 py-0.5 text-xs font-bold text-[#1b6e1f] dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300">
                      {currentCard.lessonId} · {currentCard.level.toUpperCase()}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-zinc-400">
                      Thẻ {safeIndex + 1} / {filteredCards.length}
                    </span>
                  </div>

                  <div className="mb-3 text-lg leading-[1.6] font-bold">
                    ❓ <InlineCodeText text={currentCard.question} />
                  </div>

                  {fcFlipped ? (
                    <div className="mt-4 border-t border-dashed border-gray-300 pt-4 dark:border-zinc-700">
                      <div className="mb-2.5">
                        <span className="text-xs font-bold tracking-wider text-[#2ead33] uppercase dark:text-[#45ba4b]">
                          Từ khóa tiếng Anh cần bật ra:
                        </span>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {currentCard.keywords.map((k) => (
                            <span
                              key={k}
                              className="rounded border border-gray-300 bg-gray-100 px-2 py-0.5 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-800"
                            >
                              {k}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="text-[0.95rem] leading-[1.75] text-gray-700 dark:text-zinc-300">
                        <strong>💬 Đáp án mẫu:</strong> <InlineCodeText text={currentCard.answer} />
                      </div>
                    </div>
                  ) : (
                    <p className="mt-8 text-sm text-gray-500 dark:text-zinc-400">
                      👆 Chạm vào thẻ (hoặc nhấn phím <code className="font-mono">Space</code>) để xem đáp án đối chiếu!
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
                  className="min-h-[44px] rounded-lg border border-rose-300 bg-white px-3 py-2 text-sm font-bold text-rose-700 hover:bg-rose-50 dark:border-rose-500/40 dark:bg-[#242526] dark:text-rose-300"
                >
                  🔴 Cần ôn lại
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRateFlashcard(currentCard.key, 'medium');
                    onResetFlip();
                    setFcIndex((i) => i + 1);
                  }}
                  className="min-h-[44px] rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm font-bold text-amber-800 hover:bg-amber-50 dark:border-amber-500/40 dark:bg-[#242526] dark:text-amber-300"
                >
                  🟡 Hơi ngập ngừng
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRateFlashcard(currentCard.key, 'easy');
                    onResetFlip();
                    setFcIndex((i) => i + 1);
                  }}
                  className="min-h-[44px] rounded-lg border border-emerald-400 bg-white px-3 py-2 text-sm font-bold text-emerald-800 hover:bg-emerald-50 dark:border-emerald-500/40 dark:bg-[#242526] dark:text-emerald-300"
                >
                  🟢 Thuộc làu -&gt; Tiếp
                </button>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetFlip();
                    setFcIndex((i) => (i - 1 + filteredCards.length) % filteredCards.length);
                  }}
                  className="min-h-[38px] rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold dark:border-zinc-700 dark:bg-[#242526]"
                >
                  ← Thẻ trước
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLesson(currentCard.lessonId)}
                  className="min-h-[38px] rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold dark:border-zinc-700 dark:bg-[#242526]"
                >
                  📖 Mở bài {currentCard.lessonId}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetFlip();
                    setFcIndex((i) => (i + 1) % filteredCards.length);
                  }}
                  className="min-h-[38px] rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold dark:border-zinc-700 dark:bg-[#242526]"
                >
                  Thẻ tiếp →
                </button>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-gray-200 bg-white p-8 text-center dark:border-zinc-700 dark:bg-[#242526]">
              🎉 Không có thẻ nào trong danh sách &ldquo;Cần ôn lại&rdquo;! Hãy chọn bộ lọc Trọng tâm Junior hoặc Tất cả.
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
                  { id: 'junior', label: '🎯 Junior Core' },
                  { id: 'middle', label: '⚡ Middle' },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setQLevel(pill.id)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    qLevel === pill.id
                      ? 'border-[#2ead33] bg-[#2ead33] text-white'
                      : 'border-gray-300 bg-white text-gray-600 dark:border-zinc-700 dark:bg-[#242526] dark:text-zinc-300'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-[#a6dfa8] bg-[#eaf7eb] px-3 py-1 text-xs font-bold text-[#1b6e1f] dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300">
                Điểm: {correctCount}/{filteredQuizzes.length} (Đã làm {answeredCount})
              </span>
              <button
                type="button"
                onClick={onResetQuiz}
                className="min-h-[34px] rounded-md border border-gray-300 bg-white px-3 py-1 text-xs font-semibold dark:border-zinc-700 dark:bg-[#242526]"
              >
                Làm lại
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
                    <span className="rounded-md border border-[#a6dfa8] bg-[#eaf7eb] px-2.5 py-0.5 text-xs font-bold text-[#1b6e1f] dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300">
                      {q.type === 'spot_bug' ? '🐛 Soi Bug Code' : '🎯 Câu Hỏi Bản Chất'} · Bài {q.lessonId}
                    </span>
                    <span className="text-xs font-bold text-gray-500 uppercase dark:text-zinc-400">{q.level}</span>
                  </div>

                  <div className="mb-3 text-base font-bold">
                    Câu {qIdx + 1}: <InlineCodeText text={q.question} />
                  </div>

                  {q.codeSnippet ? (
                    <div className="mb-3 max-w-full overflow-hidden rounded-lg border border-gray-300 bg-[#1e2127] dark:border-zinc-700 dark:bg-[#121316]">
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
                        'border-gray-300 bg-[#f6f8fa] text-gray-900 hover:border-[#2ead33] dark:border-zinc-700 dark:bg-[#18191a] dark:text-gray-100';
                      if (ans !== undefined) {
                        if (optIdx === q.correctIndex) {
                          styleCls =
                            'border-[#2ead33] bg-[#e6f6e6] font-semibold text-[#114214] dark:border-[#45ba4b] dark:bg-emerald-500/15 dark:text-emerald-200';
                        } else if (optIdx === ans.selectedIndex) {
                          styleCls =
                            'border-rose-400 bg-[#ffebec] text-[#4b1113] dark:border-rose-500 dark:bg-rose-500/15 dark:text-rose-200';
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
                          <strong>{String.fromCharCode(65 + optIdx)}.</strong> <InlineCodeText text={opt} />
                        </button>
                      );
                    })}
                  </div>

                  {ans !== undefined ? (
                    <div className="mt-3 rounded-r-lg border-l-4 border-l-[#2ead33] bg-[#e6f6e6] px-4 py-3 text-[0.92rem] text-[#003100] dark:border-l-[#45ba4b] dark:bg-emerald-500/15 dark:text-emerald-100">
                      <strong>{ans.correct ? '✅ Chính xác!' : '💡 Giải thích đáp án đúng:'}</strong>{' '}
                      <InlineCodeText text={q.explanation} />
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
