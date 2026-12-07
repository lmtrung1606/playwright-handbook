# Data Model Specification (`001-study-hub-v2-responsive`)

## 1. Canonical Curriculum Entities (`window.STUDY_HUB_DATA`)

### 1.1 `Profile`
- `learnerName`: `string` (non-empty)
- `targetRole`: `string`
- `playwrightVersion`: `string` (e.g. `"1.65.2"`)
- `lastUpdated`: `string` (`YYYY-MM-DD HH:mm`)

### 1.2 `Stage`
- `id`: `'stage-1' | 'stage-2' | 'stage-3' | 'stage-4' | 'stage-5' | 'stage-6' | 'stage-7'`
- `number`: `'01' .. '07'`
- `title`: `string`
- `subtitle`: `string`
- `color`: `string` (CSS hex color)

### 1.3 `Lesson` (42 canonical items: `C01` .. `C42`)
- `id`: `string` matching `/^C(0[1-9]|[1-3][0-9]|4[0-2])$/` (unique, ordered `C01`→`C42`)
- `stageId`: references `Stage.id`
- `level`: `'junior' | 'middle' | 'senior'`
  - Constraint: Total distribution across 42 lessons MUST be `21 junior`, `14 middle`, `7 senior`.
- `title`: `string` (MUST match title in `STUDY_PROGRESS.md`)
- `status`: `'not_started' | 'theory_done' | 'code_passed' | 'mastered'`
  - Constraint: MUST map 1:1 with checkbox in `STUDY_PROGRESS.md` (`[ ]` ↔ `not_started`, `[~]` ↔ `theory_done`, `[c]` ↔ `code_passed`, `[x]` ↔ `mastered`).
- `keywords`: `string[]` (3–7 English technical terms)
- `oneLiner`: `string` (concise plain-Vietnamese summary)
- `deepTheory`: `DeepTheory` (**REQUIRED non-null for all 42 lessons**)
  - `analogy`: `string`
  - `whyItMatters`: `string[]` (min 2 bullets)
  - `coreMechanics`: `{ term: string; detail: string }[]` (min 3 items)
  - `codeWalkthrough`: `{ caption: string; code: string }`
  - `antiPatterns`: `{ bad: string; good: string; reason: string }[]` (min 2 items)
  - `interviewQA`: `{ q: string; a: string }[]` (min 1 item)
- `myReport`: `MyReport | null` (non-null when `status === 'mastered'`)
  - `completedAt`: `string`
  - `interviewScore`: `string`
  - `testRunSummary`: `string`
  - `exerciseFile`: `string`
  - `yourTakeaway`: `string`

### 1.4 `MistakeEntry` (`mistakesFixedLog[]`)
- `lessonId`: references `Lesson.id`
- `date`: `string` (`YYYY-MM-DD`)
- `mistakeTitle`: `string`
- `whatHappened`: `string`
- `howFixed`: `string`
- `keyRule`: `string`

### 1.5 `CheatSheetSection` (`cheatSheet[]`)
- `id`: `string`
- `category`: `string`
- `level`: `'junior' | 'middle' | 'all'`
- `items`: `{ label: string; syntax: string; tip: string }[]`

### 1.6 `QuizChallenge` (`quizChallenges[]`, min 18 items)
- `id`: `string` (`Q01` .. `Q18+`)
- `lessonId`: references `Lesson.id`
- `level`: `'junior' | 'middle' | 'senior'`
- `type`: `'spot_bug' | 'concept'`
- `question`: `string`
- `codeSnippet`: `string | null`
- `options`: `string[]` (exactly 4 choices)
- `correctIndex`: `0 | 1 | 2 | 3`
- `explanation`: `string`

---

## 2. Browser Local Persistence Model (`localStorage['autobase_learner_state_v2']`)

Lưu trữ các tương tác tự học cá nhân trên từng thiết bị và hỗ trợ Export/Import JSON:
- `version`: `2`
- `starredLessons`: `Record<LessonId, boolean>`
- `personalNotes`: `Record<LessonId, string>`
- `flashcardRatings`: `Record<FlashcardKey, 'hard' | 'medium' | 'easy'>`
- `quizAnswers`: `Record<QuizId, { selectedIndex: number; correct: boolean }>`
