'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AccessStatus,
  LearnerLocalState,
  Lesson,
  LessonLevel,
  MeApiResponse,
  StudyHubData,
  TabId,
} from '@/types/study';
import { Navbar } from '@/components/Navbar';
import { BottomNav } from '@/components/BottomNav';
import { SidebarDrawer } from '@/components/SidebarDrawer';
import { HandbookView } from '@/components/HandbookView';
import { PracticeView } from '@/components/PracticeView';
import { CheatSheetView } from '@/components/CheatSheetView';
import { ReportView } from '@/components/ReportView';
import { MistakesView } from '@/components/MistakesView';
import { AccessGateView } from '@/components/AccessGateView';
import { AdminView } from '@/components/AdminView';

const STORAGE_KEY = 'autobase_learner_state_v2';
const EMPTY_STATE: LearnerLocalState = {
  version: 2,
  completedLessons: {},
  starredLessons: {},
  personalNotes: {},
  flashcardRatings: {},
  quizAnswers: {},
};

const TAB_LABELS: Record<TabId, string> = {
  handbook: 'Lộ Trình 42 Bài Học',
  practice: 'Trạm Luyện Phản Xạ & Quiz Soi Bug',
  cheatsheet: 'Bảng Tra Nhanh Cheat Sheet',
  report: 'Báo Cáo Tiến Độ Cá Nhân',
  mistakes: 'Sổ Tay Lỗi Thực Chiến',
  admin: 'Bảng Quản Trị Học Viên',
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
  const [forceShowGate, setForceShowGate] = useState(false);

  const [me, setMe] = useState<MeApiResponse | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const sidebarSearchRef = useRef<HTMLInputElement>(null);
  const cheatSearchRef = useRef<HTMLInputElement>(null);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const applyDocumentTheme = useCallback((nextTheme: 'light' | 'dark') => {
    const themeColor = nextTheme === 'dark' ? '#242526' : '#ffffff';
    document.documentElement.setAttribute('data-theme', nextTheme);
    document.documentElement.style.colorScheme = nextTheme;
    document.documentElement.style.backgroundColor = themeColor;

    // Re-inserting meta[name="theme-color"] forces iOS Safari UIKit to immediately repaint top status bar & bottom bar
    document.querySelectorAll('meta[name="theme-color"]').forEach((el) => el.remove());
    const meta = document.createElement('meta');
    meta.id = 'app-theme-color';
    meta.name = 'theme-color';
    meta.content = themeColor;
    document.head.appendChild(meta);
  }, []);

  useEffect(() => {
    try {
      const savedTheme = (localStorage.getItem('autobase_hub_theme') as 'light' | 'dark') || 'light';
      setTheme(savedTheme);
      applyDocumentTheme(savedTheme);
    } catch {
      // Ignore theme storage error
    }
  }, [applyDocumentTheme]);

  const pushProgressToCloud = useCallback(async (nextState: LearnerLocalState) => {
    setSyncStatus('saving');
    try {
      const res = await fetch('/api/progress', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextState),
      });
      setSyncStatus(res.ok ? 'saved' : 'error');
    } catch {
      setSyncStatus('error');
    }
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch('/api/me', { cache: 'no-store' });
      if (!res.ok) return;
      const payload: MeApiResponse = await res.json();
      setMe(payload);

      if (payload.authenticated && payload.user?.status === 'approved' && payload.progress) {
        setForceShowGate(false);
        const cloud = payload.progress;
        const cloudHasData =
          Object.keys(cloud.completedLessons || {}).length > 0 ||
          Object.keys(cloud.starredLessons || {}).length > 0 ||
          Object.keys(cloud.personalNotes || {}).length > 0 ||
          Object.keys(cloud.flashcardRatings || {}).length > 0 ||
          Object.keys(cloud.quizAnswers || {}).length > 0;

        let resolved: LearnerLocalState = {
          version: 2,
          completedLessons: cloud.completedLessons || {},
          starredLessons: cloud.starredLessons || {},
          personalNotes: cloud.personalNotes || {},
          flashcardRatings: cloud.flashcardRatings || {},
          quizAnswers: cloud.quizAnswers || {},
          personalMistakes: cloud.personalMistakes || [],
          lastLessonId: cloud.lastLessonId,
        };

        // One-time migration if cloud is brand new and browser has legacy local notes/bookmarks
        if (!cloudHasData) {
          try {
            const rawLocal = localStorage.getItem(STORAGE_KEY);
            if (rawLocal) {
              const parsed = JSON.parse(rawLocal);
              const hasLegacy =
                Object.keys(parsed.starredLessons || {}).length > 0 ||
                Object.keys(parsed.personalNotes || {}).length > 0 ||
                Object.keys(parsed.flashcardRatings || {}).length > 0 ||
                Object.keys(parsed.quizAnswers || {}).length > 0;
              if (hasLegacy) {
                resolved = {
                  ...resolved,
                  starredLessons: parsed.starredLessons || {},
                  personalNotes: parsed.personalNotes || {},
                  flashcardRatings: parsed.flashcardRatings || {},
                  quizAnswers: parsed.quizAnswers || {},
                };
                void pushProgressToCloud(resolved);
              }
            }
          } catch {
            // Ignore legacy local parse failure
          }
        }

        setLocalState(resolved);
        if (resolved.lastLessonId && data.lessons.some((l) => l.id === resolved.lastLessonId)) {
          setActiveLessonId(resolved.lastLessonId);
        }
        setSyncStatus('saved');
      } else {
        setLocalState(EMPTY_STATE);
      }
    } catch {
      // Offline fallback
    }
  }, [data.lessons, pushProgressToCloud]);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const accessStatus: AccessStatus = me?.authenticated && me.user ? me.user.status : 'guest';
  const isApproved = accessStatus === 'approved';
  const isAdmin = me?.user?.role === 'admin';

  const scheduleCloudSync = useCallback(
    (nextState: LearnerLocalState) => {
      if (!isApproved) return;
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      syncTimerRef.current = setTimeout(() => {
        void pushProgressToCloud(nextState);
      }, 350);
    },
    [isApproved, pushProgressToCloud],
  );

  const persistState = useCallback(
    (updater: (prev: LearnerLocalState) => LearnerLocalState, immediate = false) => {
      if (!isApproved) return;
      setLocalState((prev) => {
        const next = updater(prev);
        try {
          localStorage.setItem(`${STORAGE_KEY}:${me?.user?.email || 'user'}`, JSON.stringify(next));
        } catch {
          // Ignore quota error
        }
        if (immediate) {
          if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
          void pushProgressToCloud(next);
        } else {
          scheduleCloudSync(next);
        }
        return next;
      });
    },
    [isApproved, me?.user?.email, pushProgressToCloud, scheduleCloudSync],
  );

  // Build user-scoped lessons list:
  // - Admin (trungminh203@gmail.com) merges SSOT code-verified lessons + web self-completed lessons
  // - Approved learners get their own clean personal progress driven by their Gmail completedLessons
  // - Guests get clean C01 preview without private personal report data
  const effectiveLessons: Lesson[] = useMemo(() => {
    return data.lessons.map((lesson) => {
      if (!isApproved) {
        return { ...lesson, status: 'not_started', myReport: null };
      }
      if (isAdmin) {
        const done = lesson.status === 'mastered' || Boolean(localState.completedLessons[lesson.id]);
        return {
          ...lesson,
          status: done ? 'mastered' : lesson.status,
        };
      }
      const learnerDone = Boolean(localState.completedLessons[lesson.id]);
      return {
        ...lesson,
        status: learnerDone ? 'mastered' : 'not_started',
        myReport: null,
      };
    });
  }, [data.lessons, isAdmin, isApproved, localState.completedLessons]);

  // Global keyboard shortcuts ('/' or Ctrl+K for search, Space for flashcard flip, Esc for drawer)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName || '';
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';

      if ((e.key === '/' && !isTyping) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        if (activeTab === 'cheatsheet' && isApproved) {
          cheatSearchRef.current?.focus();
        } else {
          setActiveTab('handbook');
          if (window.innerWidth < 1024) setDrawerOpen(true);
          setTimeout(() => sidebarSearchRef.current?.focus(), 40);
        }
      } else if (e.code === 'Space' && !isTyping && activeTab === 'practice' && isApproved) {
        e.preventDefault();
        setFcFlipped((f) => !f);
      } else if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, isApproved]);

  const stageMap = useMemo(() => Object.fromEntries(data.stages.map((s) => [s.id, s])), [data.stages]);
  const juniorLessons = useMemo(() => effectiveLessons.filter((l) => l.level === 'junior'), [effectiveLessons]);
  const juniorMastered = useMemo(
    () => juniorLessons.filter((l) => l.status === 'mastered').length,
    [juniorLessons],
  );
  const totalMastered = useMemo(
    () => effectiveLessons.filter((l) => l.status === 'mastered').length,
    [effectiveLessons],
  );

  const customMistakes = useMemo(() => localState.personalMistakes || [], [localState.personalMistakes]);
  const effectiveMistakes = useMemo(() => {
    if (!isApproved) return [];
    if (isAdmin) return [...customMistakes, ...data.mistakesFixedLog];
    return customMistakes;
  }, [customMistakes, data.mistakesFixedLog, isAdmin, isApproved]);

  const currentIdx = Math.max(
    0,
    effectiveLessons.findIndex((l) => l.id === activeLessonId),
  );
  const currentLesson = effectiveLessons[currentIdx];
  const rawCurrentLesson = data.lessons[currentIdx];
  const prevLesson = currentIdx > 0 ? effectiveLessons[currentIdx - 1] : null;
  const nextLesson = currentIdx < effectiveLessons.length - 1 ? effectiveLessons[currentIdx + 1] : null;

  const handleToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    applyDocumentTheme(next);
    localStorage.setItem('autobase_hub_theme', next);
  };

  const handleSwitchTab = (tab: TabId) => {
    setActiveTab(tab);
    setForceShowGate(false);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleSelectLesson = (id: string) => {
    setActiveLessonId(id);
    setActiveTab('handbook');
    setForceShowGate(false);
    setDrawerOpen(false);
    if (isApproved) {
      persistState((prev) => ({ ...prev, lastLessonId: id }));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleCompleteCurrentLesson = () => {
    if (!isApproved) {
      setForceShowGate(true);
      return;
    }
    const id = currentLesson.id;
    persistState((prev) => {
      const nextCompleted = { ...prev.completedLessons };
      if (nextCompleted[id]) {
        delete nextCompleted[id];
      } else {
        nextCompleted[id] = new Date().toISOString();
      }
      return {
        ...prev,
        completedLessons: nextCompleted,
        lastLessonId: id,
      };
    }, true);
  };

  const isCurrentHandbookGateOpen =
    !isApproved && (forceShowGate || activeLessonId !== 'C01');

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
        totalLessons={effectiveLessons.length}
        mistakesCount={effectiveMistakes.length}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        accessStatus={accessStatus}
        userEmail={me?.user?.email}
        userName={me?.user?.name}
        userRole={me?.user?.role}
        pendingAdminCount={me?.pendingAdminCount || 0}
        syncStatus={syncStatus}
        oauthConfigured={Boolean(me?.oauthConfigured)}
        onOpenAuthGate={() => {
          setActiveTab('handbook');
          setForceShowGate(true);
        }}
      />

      {activeTab === 'handbook' ? (
        <main
          id="view-handbook"
          className={`grid min-h-[calc(100vh-60px)] grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] ${
            isCurrentHandbookGateOpen ? '' : 'xl:grid-cols-[310px_minmax(0,1fr)_220px]'
          }`}
        >
          <SidebarDrawer
            stages={data.stages}
            lessons={effectiveLessons}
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
            isLockedForGuest={!isApproved}
          />

          {isCurrentHandbookGateOpen ? (
            <AccessGateView
              lockedLabel={
                activeLessonId !== 'C01'
                  ? `Bài ${currentLesson.id} — ${currentLesson.title}`
                  : 'Tính năng lưu tiến trình theo Gmail'
              }
              accessStatus={accessStatus}
              userEmail={me?.user?.email}
              userName={me?.user?.name}
              existingNote={me?.user?.note || ''}
              requestedAt={me?.user?.requestedAt}
              oauthConfigured={Boolean(me?.oauthConfigured)}
              onBackToPreviewC01={() => {
                setForceShowGate(false);
                setActiveLessonId('C01');
              }}
              onRefreshSession={refreshSession}
            />
          ) : (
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
                }, true)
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
              isUnlocked={isApproved}
              isSelfCompleted={Boolean(localState.completedLessons[currentLesson.id])}
              completedAt={localState.completedLessons[currentLesson.id] || null}
              isCodeMastered={Boolean(isAdmin && rawCurrentLesson.status === 'mastered')}
              onToggleComplete={handleToggleCompleteCurrentLesson}
              onRequireAuth={() => {
                setForceShowGate(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              userEmail={me?.user?.email}
            />
          )}
        </main>
      ) : null}

      {activeTab !== 'handbook' && activeTab !== 'admin' && !isApproved ? (
        <AccessGateView
          lockedLabel={TAB_LABELS[activeTab]}
          accessStatus={accessStatus}
          userEmail={me?.user?.email}
          userName={me?.user?.name}
          existingNote={me?.user?.note || ''}
          requestedAt={me?.user?.requestedAt}
          oauthConfigured={Boolean(me?.oauthConfigured)}
          onBackToPreviewC01={() => {
            setForceShowGate(false);
            setActiveLessonId('C01');
            setActiveTab('handbook');
          }}
          onRefreshSession={refreshSession}
        />
      ) : null}

      {activeTab === 'practice' && isApproved ? (
        <PracticeView
          lessons={effectiveLessons}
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
          onResetQuiz={() => persistState((prev) => ({ ...prev, quizAnswers: {} }), true)}
          onOpenLesson={handleSelectLesson}
          fcFlipped={fcFlipped}
          onToggleFlip={() => setFcFlipped((f) => !f)}
          onResetFlip={() => setFcFlipped(false)}
        />
      ) : null}

      {activeTab === 'cheatsheet' && isApproved ? (
        <CheatSheetView sections={data.cheatSheet} searchInputRef={cheatSearchRef} />
      ) : null}

      {activeTab === 'report' && isApproved ? (
        <ReportView
          profile={data.profile}
          stages={data.stages}
          lessons={effectiveLessons}
          quizTotal={data.quizChallenges.length}
          localState={localState}
          onImportState={(imported) => persistState(() => imported, true)}
          onJumpLesson={handleSelectLesson}
          userEmail={me?.user?.email}
        />
      ) : null}

      {activeTab === 'mistakes' && isApproved ? (
        <MistakesView
          logs={effectiveMistakes}
          customCount={customMistakes.length}
          lessons={effectiveLessons}
          onAddMistake={(entry) =>
            persistState(
              (prev) => ({
                ...prev,
                personalMistakes: [entry, ...(prev.personalMistakes || [])],
              }),
              true,
            )
          }
          onRemoveCustomMistake={(idx) =>
            persistState(
              (prev) => ({
                ...prev,
                personalMistakes: (prev.personalMistakes || []).filter((_, i) => i !== idx),
              }),
              true,
            )
          }
        />
      ) : null}

      {activeTab === 'admin' && isAdmin ? (
        <AdminView
          totalLessons={effectiveLessons.length}
          adminCodeMasteredIds={data.lessons.filter((l) => l.status === 'mastered').map((l) => l.id)}
          onUsersChanged={refreshSession}
        />
      ) : null}

      <BottomNav activeTab={activeTab} onSwitchTab={handleSwitchTab} />
    </div>
  );
}
