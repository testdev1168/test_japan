// 단어 학습 앱의 공통 도메인 타입을 정의하는 모듈
import type { N5Progress } from './n5.ts';

export type Category =
  | '인사·표현'
  | '숫자·수량'
  | '날짜·시간'
  | '가족'
  | '동사'
  | '형용사'
  | '일상·사물'
  | '음식'
  | '동물'
  | '장소·여행'
  | '기타';

export type PartOfSpeech =
  | 'noun'
  | 'verb'
  | 'i-adjective'
  | 'na-adjective'
  | 'adverb'
  | 'expression'
  | 'numeral';

export type ContentStatus = 'basic' | 'enriched';

export type ExampleReviewStatus = 'ai_reviewed' | 'ai_draft';

export interface WordExample {
  japanese: string;
  reading?: string;
  korean: string;
  clozeJapanese?: string;
  conjugationHint?: string;
  reviewStatus?: ExampleReviewStatus;
}

export interface Word {
  id: string;
  japanese: string;
  reading: string;
  meaning: string;
  romaji: string;
  category: Category;
  emoji: string;
  memorized: boolean;
  kanaReading: string;
  partOfSpeech: PartOfSpeech;
  examples: WordExample[];
  relatedWordIds: string[];
  contentStatus: ContentStatus;
  audioUrl?: string;
  pitchAccent?: string;
}

export type WordSeed = Omit<
  Word,
  'kanaReading' | 'partOfSpeech' | 'examples' | 'relatedWordIds' | 'contentStatus' | 'audioUrl' | 'pitchAccent'
> &
  Partial<Pick<Word, 'kanaReading' | 'partOfSpeech' | 'examples' | 'relatedWordIds' | 'contentStatus' | 'audioUrl' | 'pitchAccent'>>;

export interface DailyActivity {
  memorized: number;
  quizCount: number;
  quizCorrect: number;
  kanaPractice: number;
  reviews: number;
  newWords: number;
  kanaScoreTotal: number;
  kanaScoreCount: number;
}

export interface WeeklyActivityDay {
  date: string;
  reviews: number;
  kanaPractice: number;
  memorized: number;
  total: number;
}

export interface WeeklyActivitySummary {
  days: WeeklyActivityDay[];
  total: number;
  activeDays: number;
  reviews: number;
  kanaPractice: number;
  memorized: number;
}

export type MasteryStage = 'new' | 'learning' | 'review' | 'familiar' | 'mastered';

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface WordProgress {
  wordId: string;
  stage: MasteryStage;
  easeFactor: number;
  intervalDays: number;
  dueDate: string;
  repetitions: number;
  lapses: number;
  correctCount: number;
  incorrectCount: number;
  lastReviewedAt: string | null;
  lastResult: 'correct' | 'incorrect' | null;
}

export type LearningGoal = 'jlpt' | 'travel' | 'daily' | 'foundation' | 'stages';

export type LearningLevel = 'beginner' | 'elementary' | 'n5';

export interface UserSettings {
  onboarded: boolean;
  goal: LearningGoal;
  level: LearningLevel;
  dailyMinutes: number;
  showKoreanReading: boolean;
}

export interface UserProgress {
  xp: number;
  streak: number;
  lastStudyDate: string | null;
  memorizedWordIds: string[];
  favoriteWordIds: string[];
  // 이전 버전의 저장 데이터를 읽기 위해 유지하는 필드
  completedQuestIds: string[];
  completedLessonIds: string[];
  quizBestScore: number;
  dailyActivity: Record<string, DailyActivity>;
  wordProgress: Record<string, WordProgress>;
  settings: UserSettings;
}

export interface ProgressBackup {
  app: 'jp-vocab';
  version: 1;
  exportedAt: string;
  userProgress: UserProgress;
  n5Progress: N5Progress;
}

export type BackupImportResult =
  | { ok: true; message: string; backup: ProgressBackup }
  | { ok: false; message: string };

export interface CurriculumLesson {
  id: string;
  category: Category;
  index: number;
  title: string;
  wordIds: string[];
}

export interface CurriculumUnit {
  category: Category;
  title: string;
  description: string;
  lessons: CurriculumLesson[];
}

export interface DailyPlan {
  lesson: CurriculumLesson | null;
  newWords: Word[];
  reviewWords: Word[];
  words: Word[];
  capacity: number;
  newLimit: number;
}

export type PracticeMode =
  | 'study'
  | 'daily'
  | 'multiple-choice'
  | 'reverse'
  | 'listening'
  | 'typing'
  | 'cloze'
  | 'mistakes'
  | 'weekly';

export type QuestionKind = 'multiple-choice' | 'reverse' | 'listening' | 'typing' | 'cloze';

export interface PracticeQuestion {
  id: string;
  wordId: string;
  kind: QuestionKind;
  prompt: string;
  instruction: string;
  options: string[];
  answer: string;
  acceptedAnswers: string[];
  explanation: string;
  example?: WordExample;
  isRetry?: boolean;
}

export interface LearningSession {
  key: number;
  mode: PracticeMode;
  questions: PracticeQuestion[];
  words?: Word[];
  lesson?: CurriculumLesson;
}

export interface QuizProgressState {
  progress: UserProgress;
  dailyPlan: DailyPlan;
  activeLesson: CurriculumLesson | null;
  studyWords: Word[];
  session: LearningSession | null;
  notice: string;
}

export interface QuizProgressActions {
  onStartSession: (mode: PracticeMode) => void;
  onExitSession: () => void;
  onRestartSession: () => void;
  onReroll: () => void;
  onReviewWord: (wordId: string, rating: ReviewRating, lesson?: CurriculumLesson, correct?: boolean) => void;
  onToggleFavorite: (wordId: string) => void;
  onRecordKanaPractice: (score: number) => void;
  onSaveQuizScore: (correctCount: number) => void;
  onShowKoreanReadingChange: (show: boolean) => void;
}

export interface ProgressContextValue {
  state: QuizProgressState;
  actions: QuizProgressActions;
}

export interface PracticeResult {
  questionId: string;
  wordId: string;
  kind: QuestionKind;
  correct: boolean;
}

export interface KanaScore {
  total: number;
  coverage: number;
  precision: number;
  strokeScore: number;
  strokeCount: number;
  expectedStrokeCount: number;
  feedback: string;
}

export interface PronunciationExample {
  japanese: string;
  sound: string;
  meaning: string;
}

export interface PronunciationRule {
  id: string;
  title: string;
  marker: string;
  summary: string;
  examples: [PronunciationExample, PronunciationExample];
}

export interface PronunciationQuizQuestion {
  id: string;
  ruleId: string;
  ruleTitle: string;
  summary: string;
  japanese: string;
  meaning: string;
  answer: string;
  options: string[];
}
