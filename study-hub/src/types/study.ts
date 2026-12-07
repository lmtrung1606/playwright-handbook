export type LessonLevel = 'junior' | 'middle' | 'senior';
export type LessonStatus = 'not_started' | 'theory_done' | 'code_passed' | 'mastered';
export type TabId = 'handbook' | 'practice' | 'cheatsheet' | 'report' | 'mistakes' | 'admin';

export type AccessStatus = 'guest' | 'unrequested' | 'pending' | 'approved' | 'rejected' | 'revoked';
export type UserRole = 'admin' | 'learner';

export interface CloudUserProfile {
  email: string;
  name: string;
  image: string | null;
  role: UserRole;
  status: Exclude<AccessStatus, 'guest'>;
  note: string;
  requestedAt: string | null;
  lastEmailSentAt: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserSummary extends CloudUserProfile {
  completedCount: number;
  completedLessonIds?: string[];
  lastLessonId: string;
  progressUpdatedAt: string | null;
}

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
  completedLessons: Record<string, string>;
  starredLessons: Record<string, boolean>;
  personalNotes: Record<string, string>;
  flashcardRatings: Record<string, 'hard' | 'medium' | 'easy'>;
  quizAnswers: Record<string, { selectedIndex: number; correct: boolean }>;
  personalMistakes?: MistakeEntry[];
  lastLessonId?: string;
  updatedAt?: string;
}

export interface MeApiResponse {
  authenticated: boolean;
  storageConfigured: boolean;
  oauthConfigured: boolean;
  user: {
    email: string;
    name: string;
    image: string | null;
    role: UserRole;
    status: Exclude<AccessStatus, 'guest'>;
    note: string;
    requestedAt: string | null;
  } | null;
  progress: LearnerLocalState | null;
  pendingAdminCount: number;
}
