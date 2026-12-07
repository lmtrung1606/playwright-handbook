'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { LearnerLocalState, LessonLevel, StudyHubData, TabId } from '@/types/study';
import { Navbar } from '@/components/Navbar';
import { BottomNav } from '@/components/BottomNav';
import { SidebarDrawer } from '@/components/SidebarDrawer';
import { HandbookView } from '@/components/HandbookView';
import { PracticeView } from '@/components/PracticeView';
import { CheatSheetView } from '@/components/CheatSheetView';
import { ReportView } from '@/components/ReportView';
import { MistakesView } from '@/components/MistakesView';

const STORAGE_KEY = 'autobase_learner_state_v2';
const EMPTY_STATE: LearnerLocalState = {
  version: 2,
  starredLessons: {},
  personalNotes: {},
  flashcardRatings: {},
  quizAnswers: {},
};

export function StudyHubShell({ data }: { data: StudyHubData }) {
  const [activeTab, setActiveTab] = useState<TabId>('handbook');
  const [activeLessonId, setActiveLessonId] = useState<string>('C01');
  const [activeLevel, setActiveLevel] = useState<'all' | LessonLevel>('all');
  const [activeFilter, setActiveFilter] = useState<'all' | 'mastered' | 'not_started' | 'starred'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [localState, setLocalState] = useState<LearnerLocalState>(EMPTY_STATE);
  const [fcFlipped, setFcFlipped] = useState(false);

  const sidebarSearchRef = useRef<HTMLInputElement>(null);
  const cheatSearchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const savedTheme = (localStorage.getItem('autobase_hub_theme') as 'light' | 'dark') || 'light';
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);

      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setLocalState({
          version: 2,
          starredLessons: parsed.starredLessons || {},
          personalNotes: parsed.personalNotes || {},
          flashcardRatings: parsed.flashcardRatings || {},
          quizAnswers: parsed.quizAnswers || {},
        });
      }
    } catch {
      // Ignore malformed storage
    }
  }, []);

  const persistState = (updater: (prev: LearnerLocalState) => LearnerLocalState) => {
    setLocalState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  };

  // Global keyboard shortcuts ('/' or Ctrl+K for search, Space for flashcard flip, Esc for drawer)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName || '';
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';

      if ((e.key === '/' && !isTyping) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        if (activeTab === 'cheatsheet') {
          cheatSearchRef.current?.focus();
        } else {
          setActiveTab('handbook');
          if (window.innerWidth < 1024) setDrawerOpen(true);
          setTimeout(() => sidebarSearchRef.current?.focus(), 40);
        }
      } else if (e.code === 'Space' && !isTyping && activeTab === 'practice') {
        e.preventDefault();
        setFcFlipped((f) => !f);
      } else if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab]);

  const stageMap = useMemo(() => Object.fromEntries(data.stages.map((s) => [s.id, s])), [data.stages]);
  const juniorLessons = useMemo(() => data.lessons.filter((l) => l.level === 'junior'), [data.lessons]);
  const juniorMastered = useMemo(() => juniorLessons.filter((l) => l.status === 'mastered').length, [juniorLessons]);
  const totalMastered = useMemo(() => data.lessons.filter((l) => l.status === 'mastered').length, [data.lessons]);

  const currentIdx = Math.max(
    0,
    data.lessons.findIndex((l) => l.id === activeLessonId),
  );
  const currentLesson = data.lessons[currentIdx];
  const prevLesson = currentIdx > 0 ? data.lessons[currentIdx - 1] : null;
  const nextLesson = currentIdx < data.lessons.length - 1 ? data.lessons[currentIdx + 1] : null;

  const handleToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('autobase_hub_theme', next);
  };

  const handleSwitchTab = (tab: TabId) => {
    setActiveTab(tab);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSelectLesson = (id: string) => {
    setActiveLessonId(id);
    setActiveTab('handbook');
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      <Navbar
        activeTab={activeTab}
        onSwitchTab={handleSwitchTab}
        onOpenDrawer={() => {
          setActiveTab('handbook');
          setDrawerOpen(true);
        }}
        juniorMastered={juniorMastered}
        juniorTotal={juniorLessons.length}
        totalMastered={totalMastered}
        totalLessons={data.lessons.length}
        mistakesCount={data.mistakesFixedLog.length}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {activeTab === 'handbook' ? (
        <main
          id="view-handbook"
          className="grid min-h-[calc(100vh-60px)] grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] xl:grid-cols-[310px_minmax(0,1fr)_220px]"
        >
          <SidebarDrawer
            stages={data.stages}
            lessons={data.lessons}
            activeLessonId={activeLessonId}
            onSelectLesson={handleSelectLesson}
            activeLevel={activeLevel}
            onChangeLevel={setActiveLevel}
            activeFilter={activeFilter}
            onChangeFilter={setActiveFilter}
            searchQuery={searchQuery}
            onChangeSearch={setSearchQuery}
            starredLessons={localState.starredLessons}
            isOpenMobile={drawerOpen}
            onCloseMobile={() => setDrawerOpen(false)}
            searchInputRef={sidebarSearchRef}
          />

          <HandbookView
            lesson={currentLesson}
            stage={stageMap[currentLesson.stageId]}
            prevLesson={prevLesson}
            nextLesson={nextLesson}
            playwrightVersion={data.profile.playwrightVersion}
            isStarred={Boolean(localState.starredLessons[currentLesson.id])}
            onToggleStar={() =>
              persistState((prev) => {
                const nextStars = { ...prev.starredLessons };
                if (nextStars[currentLesson.id]) delete nextStars[currentLesson.id];
                else nextStars[currentLesson.id] = true;
                return { ...prev, starredLessons: nextStars };
              })
            }
            personalNote={localState.personalNotes[currentLesson.id] || ''}
            onChangeNote={(val) =>
              persistState((prev) => {
                const nextNotes = { ...prev.personalNotes };
                if (val.trim()) nextNotes[currentLesson.id] = val;
                else delete nextNotes[currentLesson.id];
                return { ...prev, personalNotes: nextNotes };
              })
            }
            onJumpLesson={handleSelectLesson}
          />
        </main>
      ) : null}

      {activeTab === 'practice' ? (
        <PracticeView
          lessons={data.lessons}
          quizzes={data.quizChallenges}
          flashcardRatings={localState.flashcardRatings}
          onRateFlashcard={(key, rating) =>
            persistState((prev) => ({
              ...prev,
              flashcardRatings: { ...prev.flashcardRatings, [key]: rating },
            }))
          }
          quizAnswers={localState.quizAnswers}
          onAnswerQuiz={(qid, selectedIndex, correct) =>
            persistState((prev) => ({
              ...prev,
              quizAnswers: { ...prev.quizAnswers, [qid]: { selectedIndex, correct } },
            }))
          }
          onResetQuiz={() => persistState((prev) => ({ ...prev, quizAnswers: {} }))}
          onOpenLesson={handleSelectLesson}
          fcFlipped={fcFlipped}
          onToggleFlip={() => setFcFlipped((f) => !f)}
          onResetFlip={() => setFcFlipped(false)}
        />
      ) : null}

      {activeTab === 'cheatsheet' ? (
        <CheatSheetView sections={data.cheatSheet} searchInputRef={cheatSearchRef} />
      ) : null}

      {activeTab === 'report' ? (
        <ReportView
          profile={data.profile}
          stages={data.stages}
          lessons={data.lessons}
          quizTotal={data.quizChallenges.length}
          localState={localState}
          onImportState={(imported) => persistState(() => imported)}
          onJumpLesson={handleSelectLesson}
        />
      ) : null}

      {activeTab === 'mistakes' ? <MistakesView logs={data.mistakesFixedLog} /> : null}

      <BottomNav activeTab={activeTab} onSwitchTab={handleSwitchTab} />
    </div>
  );
}
