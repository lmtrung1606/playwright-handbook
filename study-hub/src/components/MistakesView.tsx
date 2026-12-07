'use client';

import React, { useState } from 'react';
import { BookmarkCheck, Plus, Trash2, X } from 'lucide-react';
import type { Lesson, MistakeEntry } from '@/types/study';
import { InlineCodeText } from '@/lib/highlight';

interface MistakesViewProps {
  logs: MistakeEntry[];
  customCount: number;
  lessons: Lesson[];
  onAddMistake: (entry: MistakeEntry) => void;
  onRemoveCustomMistake: (customIndex: number) => void;
}

export function MistakesView({
  logs,
  customCount,
  lessons,
  onAddMistake,
  onRemoveCustomMistake,
}: MistakesViewProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [lessonId, setLessonId] = useState('C01');
  const [mistakeTitle, setMistakeTitle] = useState('');
  const [whatHappened, setWhatHappened] = useState('');
  const [howFixed, setHowFixed] = useState('');
  const [keyRule, setKeyRule] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mistakeTitle.trim()) return;
    onAddMistake({
      lessonId,
      date: new Date().toISOString().slice(0, 10),
      mistakeTitle: mistakeTitle.trim(),
      whatHappened: whatHappened.trim(),
      howFixed: howFixed.trim(),
      keyRule: keyRule.trim(),
    });
    setMistakeTitle('');
    setWhatHappened('');
    setHowFixed('');
    setKeyRule('');
    setFormOpen(false);
  };

  return (
    <div id="view-mistakes" className="mx-auto max-w-[1100px] px-4 pt-6 pb-28 sm:px-7 lg:pt-9">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="mb-1 text-2xl font-bold tracking-tight sm:text-[1.6rem]">
            Sổ Tay &ldquo;Lỗi Đã Sửa &amp; Bài Học Xương Máu&rdquo;
          </h1>
          <p className="text-sm text-gray-600 dark:text-zinc-400">
            Lưu riêng theo tài khoản Gmail của bạn — đọc lại 15 phút trước giờ phỏng vấn để có sẵn tình huống thực tế kể cho nhà tuyển dụng.
          </p>
        </div>

        <button
          type="button"
          id="open-add-mistake-btn"
          onClick={() => setFormOpen((o) => !o)}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#2ead33] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#248f28]"
        >
          {formOpen ? <X className="h-3.5 w-3.5" strokeWidth={1.75} /> : <Plus className="h-3.5 w-3.5" strokeWidth={2} />}
          <span>{formOpen ? 'Đóng biểu mẫu' : 'Ghi lại lỗi mới'}</span>
        </button>
      </div>

      {formOpen ? (
        <form
          onSubmit={handleSubmit}
          className="mb-6 space-y-3.5 rounded-xl border border-gray-200 bg-white p-5 dark:border-zinc-700 dark:bg-[#242526]"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[180px_minmax(0,1fr)]">
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-zinc-300">Bài học</label>
              <select
                value={lessonId}
                onChange={(e) => setLessonId(e.target.value)}
                className="w-full rounded-md border border-gray-200 bg-[#f8f9fb] px-3 py-2 text-sm outline-none focus:border-[#2ead33] dark:border-zinc-700 dark:bg-[#18191a]"
              >
                {lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.id} — {l.title.slice(0, 28)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-zinc-300">
                Tên lỗi / Tình huống vấp phải *
              </label>
              <input
                type="text"
                required
                value={mistakeTitle}
                onChange={(e) => setMistakeTitle(e.target.value)}
                placeholder="VD: Quên await trước expect().toBeVisible() khiến test pass giả"
                className="w-full rounded-md border border-gray-200 bg-[#f8f9fb] px-3 py-2 text-sm outline-none focus:border-[#2ead33] dark:border-zinc-700 dark:bg-[#18191a]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-zinc-300">
                Chuyện gì đã xảy ra
              </label>
              <textarea
                rows={2}
                value={whatHappened}
                onChange={(e) => setWhatHappened(e.target.value)}
                placeholder="Mô tả triệu chứng lỗi khi chạy code hoặc câu trả lời bị thiếu ý..."
                className="w-full rounded-md border border-gray-200 bg-[#f8f9fb] p-2.5 text-sm outline-none focus:border-[#2ead33] dark:border-zinc-700 dark:bg-[#18191a]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-zinc-300">
                Cách đã khắc phục
              </label>
              <textarea
                rows={2}
                value={howFixed}
                onChange={(e) => setHowFixed(e.target.value)}
                placeholder="Cách sửa code chuẩn Playwright / từ khóa đã bổ sung..."
                className="w-full rounded-md border border-gray-200 bg-[#f8f9fb] p-2.5 text-sm outline-none focus:border-[#2ead33] dark:border-zinc-700 dark:bg-[#18191a]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-700 dark:text-zinc-300">
              Quy tắc cốt lõi cần nhớ
            </label>
            <input
              type="text"
              value={keyRule}
              onChange={(e) => setKeyRule(e.target.value)}
              placeholder="1 câu quy tắc ngắn gọn để không bao giờ lặp lại lỗi này..."
              className="w-full rounded-md border border-gray-200 bg-[#f8f9fb] px-3 py-2 text-sm outline-none focus:border-[#2ead33] dark:border-zinc-700 dark:bg-[#18191a]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#2ead33] px-4 py-2 text-xs font-semibold text-white hover:bg-[#248f28]"
            >
              <span>Lưu vào Sổ Tay Lỗi</span>
            </button>
          </div>
        </form>
      ) : null}

      <div className="space-y-4">
        {logs.map((m, idx) => {
          const isCustomEntry = idx < customCount;
          return (
            <div
              key={`${m.lessonId}-${idx}`}
              className="rounded-xl border border-gray-200 border-l-4 border-l-amber-500 bg-white p-5 dark:border-zinc-700 dark:border-l-amber-500 dark:bg-[#242526]"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="rounded-md border border-emerald-200 bg-emerald-50/80 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                  Bài {m.lessonId}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-gray-500 dark:text-zinc-400">{m.date}</span>
                  {isCustomEntry ? (
                    <button
                      type="button"
                      onClick={() => onRemoveCustomMistake(idx)}
                      title="Xóa ghi chép này"
                      className="inline-flex h-7 w-7 items-center justify-center rounded text-gray-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  ) : null}
                </div>
              </div>
              <h3 className="mb-2.5 text-lg font-bold">{m.mistakeTitle}</h3>
              {m.whatHappened ? (
                <p className="mb-2 text-[0.93rem] text-gray-700 dark:text-zinc-300">
                  <strong>Chuyện gì đã xảy ra:</strong> <InlineCodeText text={m.whatHappened} />
                </p>
              ) : null}
              {m.howFixed ? (
                <p className="mb-3 text-[0.93rem] text-gray-700 dark:text-zinc-300">
                  <strong>Cách đã khắc phục:</strong> <InlineCodeText text={m.howFixed} />
                </p>
              ) : null}
              {m.keyRule ? (
                <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-[0.9rem] dark:border-emerald-500/30 dark:bg-emerald-500/10">
                  <BookmarkCheck className="mt-1 h-4 w-4 shrink-0 text-[#2ead33] dark:text-[#45ba4b]" strokeWidth={2} />
                  <div>
                    <strong>Quy tắc ghi nhớ:</strong> <InlineCodeText text={m.keyRule} />
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}

        {logs.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500 dark:border-zinc-700 dark:bg-[#242526] dark:text-zinc-400">
            Sổ tay lỗi của bạn hiện đang trống. Khi làm bài tập hoặc Quiz Soi Bug gặp bẫy hay, hãy bấm{' '}
            <strong>Ghi lại lỗi mới</strong> để lưu vào tài khoản Gmail của bạn.
          </div>
        ) : null}
      </div>
    </div>
  );
}
