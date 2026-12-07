# Tasks: AutoBase Study Hub v2 — SDD Curriculum, Active Recall & Responsive UX

**Input**: Design documents from `specs/001-study-hub-v2-responsive/` (`spec.md`, `research.md`, `data-model.md`, `plan.md`, `quickstart.md`)

---

## Phase 1: Setup & Docs-as-SSOT Infrastructure

- [x] T001 Update `d:\AutoBase\package.json` scripts to add `docs:validate` (`node scripts/validate-docs-sync.js`)
- [x] T002 Create SSOT validation script in `d:\AutoBase\scripts\validate-docs-sync.js` enforcing all constraints in `data-model.md` (`Lesson.id`, `Lesson.level`, `Lesson.status`, `Lesson.deepTheory`, `QuizChallenge.options`)

---

## Phase 2: Foundational — Curriculum Optimization Across SSOT Docs (US1 & US5)

- [x] T003 [US1] Update `d:\AutoBase\STUDY_PROGRESS.md` with the optimized 42-lesson pedagogical order and explicit `[Junior]` / `[Middle]` / `[Senior]` level tags (preserving `C01` `[x]`)
- [x] T004 [P] [US5] Synchronize `d:\AutoBase\.agents\skills\autobase-concept-tutor\references\concept-catalog.md` and `d:\AutoBase\.agents\skills\autobase-concept-tutor\SKILL.md` with the new 42-lesson ordering and modular data paths
- [x] T005 [P] [US5] Update `d:\AutoBase\AGENTS.md` and `d:\AutoBase\README.md` to reference the SDD Docs-as-SSOT workflow (`npm run docs:validate`)

---

## Phase 3: User Story 1 — Complete 42-Lesson Deep Theory & Tiered Reading Experience (Priority: P1)

**Goal**: Provide complete 4-step theory for all 42 lessons (`21 junior / 14 middle / 7 senior`), level filtering, TypeScript syntax highlighting, and right-side Table of Contents.
**Independent Test**: Filter by `🎯 Junior (21)` and open lessons across all 7 stages; confirm full 4-step notes, syntax highlighting, and TOC navigation.

- [x] T006 [P] [US1] Author complete deep theory for lessons `C01`–`C21` (with `Lesson.level` and `Lesson.deepTheory` per `data-model.md`) in `d:\AutoBase\study-hub\data\curriculum-part1.js`
- [x] T007 [P] [US1] Author complete deep theory for lessons `C22`–`C42` (with `Lesson.level` and `Lesson.deepTheory` per `data-model.md`) in `d:\AutoBase\study-hub\data\curriculum-part2.js`
- [x] T008 [US1] Update aggregator `d:\AutoBase\study-hub\data\study-data.js` to assemble `window.STUDY_HUB_DATA` cleanly from modular data files

---

## Phase 4: User Story 3 & 4 — Active Recall (Flashcards, Spot-the-Bug Quiz) & 1-Page Cheat Sheet (Priority: P2)

**Goal**: Enable active interview practice via SRS Flashcards, 18+ Spot-the-Bug/Concept Quiz challenges, searchable Cheat Sheet, bookmarks, and per-lesson personal notes.
**Independent Test**: Flip & rate flashcards, answer quiz questions with instant explanation, filter & copy Cheat Sheet snippets, and save a personal note persisting across reload.

- [x] T009 [US3] Author 18 categorized Quiz & Spot-the-Bug challenges (`QuizChallenge`) and 6 Cheat Sheet categories (`CheatSheetSection`) per `data-model.md` in `d:\AutoBase\study-hub\data\practice-tools.js`

---

## Phase 5: User Story 2 — Mobile-First Responsive UI, Study-Anywhere LAN Server & Backup (Priority: P1)

**Goal**: Deliver seamless reading and practice across mobile (`375px`), tablet (`768px`), and desktop (`1440px`), LAN Wi-Fi server output, and JSON progress export/import.
**Independent Test**: Verify 0px horizontal overflow on mobile/tablet/desktop, working mobile slide-over drawer + bottom navigation bar, and working JSON export/import.

- [x] T010 [P] [US2] Upgrade `d:\AutoBase\study-hub\serve.js` to bind `0.0.0.0:4174` (configurable) and print both localhost and Wi-Fi LAN URLs for smartphone access
- [x] T011 [US2] Upgrade `d:\AutoBase\study-hub\index.html` with Mobile Header/Drawer trigger, 3-column Docs + Right TOC structure, Practice/CheatSheet views, and Mobile Bottom Navigation Bar
- [x] T012 [US2] Upgrade `d:\AutoBase\study-hub\styles.css` with syntax-highlighting tokens, Flashcard 3D flip cards, Quiz & Cheat Sheet grids, Right TOC, Slide-over Drawer, Bottom Nav, and overflow-safe responsive breakpoints
- [x] T013 [US1] Implement level filters, bookmarks, personal notes, syntax highlighter, TOC, keyboard shortcuts (`/` or `Ctrl+K`), Flashcards SRS, Quiz engine, Cheat Sheet search, and JSON Export/Import in `d:\AutoBase\study-hub\app.js`

---

## Phase 6: Polish & Automated SDD Verification

- [x] T014 Run `npm run docs:validate` (`d:\AutoBase\scripts\validate-docs-sync.js`) and fix any discrepancy until 100% SSOT pass
- [x] T015 Create automated Playwright E2E & Responsive verification suite in `d:\AutoBase\practice\00-platform\study-hub-v2.spec.ts` covering Desktop (`1440x900`), Tablet (`768x1024`), and Mobile (`375x812`)
- [x] T016 Run full Playwright test suite (`npm test`) and restart/reload `http://127.0.0.1:4174` to visually verify Study Hub v2
