export type LessonLevel = 'junior' | 'middle' | 'senior';
export type LessonStatus = 'not_started' | 'theory_done' | 'code_passed' | 'mastered';
export type TabId = 'handbook' | 'practice' | 'cheatsheet' | 'report' | 'mistakes';

export interface LearnerProfile {
  learnerName: string;
  targetRole: string;
  playwrightVersion: string;
  lastUpdated: string;
}

export interface Stage {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  color: string;
}

export interface MistakeEntry {
  lessonId: string;
  date: string;
  mistakeTitle: string;
  whatHappened: string;
  howFixed: string;
  keyRule: string;
}

export interface DeepTheory {
  analogy: string;
  whyItMatters: string[];
  coreMechanics: { term: string; detail: string }[];
  codeWalkthrough: { caption: string; code: string };
  antiPatterns: { bad: string; good: string; reason: string }[];
  interviewQA: { q: string; a: string }[];
}

export interface MyReport {
  completedAt: string;
  interviewScore: string;
  testRunSummary: string;
  exerciseFile: string;
  yourTakeaway: string;
}

export interface Lesson {
  id: string;
  stageId: string;
  level: LessonLevel;
  title: string;
  status: LessonStatus;
  keywords: string[];
  oneLiner: string;
  deepTheory: DeepTheory;
  myReport: MyReport | null;
}

export interface CheatSheetSection {
  id: string;
  category: string;
  level: string;
  items: { label: string; syntax: string; tip: string }[];
}

export interface QuizChallenge {
  id: string;
  lessonId: string;
  level: LessonLevel;
  type: 'spot_bug' | 'concept';
  question: string;
  codeSnippet: string | null;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StudyHubData {
  profile: LearnerProfile;
  stages: Stage[];
  mistakesFixedLog: MistakeEntry[];
  lessons: Lesson[];
  cheatSheet: CheatSheetSection[];
  quizChallenges: QuizChallenge[];
}

export interface LearnerLocalState {
  version: 2;
  starredLessons: Record<string, boolean>;
  personalNotes: Record<string, string>;
  flashcardRatings: Record<string, 'hard' | 'medium' | 'easy'>;
  quizAnswers: Record<string, { selectedIndex: number; correct: boolean }>;
}
