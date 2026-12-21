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

export interface WordExample {
  japanese: string;
  korean: string;
  clozeJapanese?: string;
  conjugationHint?: string;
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

export interface Quest {
  id: string;
  title: string;
  description: string;
  target: number;
  unit: QuestUnit;
  rewardXp: number;
  icon: string;
}

export type QuestUnit = 'words' | 'reviews' | 'streak';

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

export type LearningGoal = 'jlpt' | 'travel' | 'daily' | 'foundation';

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
  completedQuestIds: string[];
  completedLessonIds: string[];
  quizBestScore: number;
  dailyActivity: Record<string, DailyActivity>;
  wordProgress: Record<string, WordProgress>;
  settings: UserSettings;
}

export interface QuizState {
  wordIds: string[];
  currentIndex: number;
  options: Word[];
  maxHearts: number;
  hearts: number;
  correctCount: number;
  selectedOption: string | null;
  feedback: 'correct' | 'wrong' | null;
  gameOver: boolean;
}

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
