// 공통 타입 정의 — 모든 데이터/컴포넌트/훅은 이 타입을 사용한다.

/** 11개 카테고리 (순서 = 로드맵 클리어 순서) */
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

/** 단어 — src/data/words.json 한 항목에 대응 */
export interface Word {
  id: string; // kebab-case (예: w-ramen)
  japanese: string; // 일본어 표기
  reading: string; // 한글 읽기
  meaning: string; // 뜻
  romaji: string; // 로마자 발음
  category: Category;
  emoji: string;
  memorized: boolean; // 원본 데이터 기준 외움 여부
}

/** 일일 퀘스트 */
export interface Quest {
  id: string;
  title: string;
  description: string;
  target: number; // 목표 수치
  unit: QuestUnit;
  rewardXp: number;
  icon: string;
}

export type QuestUnit = 'words' | 'reviews' | 'streak';

/** 하루 활동 기록 */
export interface DailyActivity {
  memorized: number; // 오늘 암기한 단어 수
  quizCount: number; // 오늘 푼 퀴즈 문제 수
  quizCorrect: number; // 오늘 퀴즈 정답 수
  kanaPractice: number; // 오늘 가나 연습 횟수
}

/** 사용자 진도 (localStorage 저장) */
export interface UserProgress {
  xp: number;
  streak: number; // 연속 학습일
  lastStudyDate: string | null; // YYYY-MM-DD
  memorizedWordIds: string[]; // 암기 완료
  favoriteWordIds: string[]; // 즐겨찾기
  completedQuestIds: string[];
  quizBestScore: number; // 퀴즈 최고 정답 수
  dailyActivity: Record<string, DailyActivity>; // 날짜(YYYY-MM-DD)별 활동
}

/** 4지선다 퀴즈 진행 상태 */
export interface QuizState {
  wordIds: string[]; // 이번 출제 단어 id 목록 (배열 순서 = 출제 순서)
  currentIndex: number; // 현재 문제 번호
  options: Word[]; // 현재 문제의 4지선다 (정답 + 오답 단어)
  maxHearts: number; // 최대 하트 (출제 수에 비례)
  hearts: number; // 남은 하트
  correctCount: number;
  selectedOption: string | null; // 방금 선택한 보기
  feedback: 'correct' | 'wrong' | null;
  gameOver: boolean;
}
