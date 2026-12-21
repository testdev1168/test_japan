// 오늘의 학습 시작 상태와 레슨별 시작 모드를 계산하는 함수
import type {
  CurriculumLesson,
  DailyPlan,
  PracticeMode,
  UserProgress,
} from '../types/index.ts';
import { isLessonComplete } from '../data/curriculum.ts';

export function getDailyStartState(plan: Pick<DailyPlan, 'words'>, dueCount: number) {
  const canStart = plan.words.length > 0;
  const label = !canStart
    ? '학습할 단어가 없어요'
    : dueCount > 0
      ? '지금 복습하기 →'
      : '새 단어 학습하기 →';
  return { canStart, label };
}

export function getLessonStartMode(
  lesson: CurriculumLesson,
  progress: Pick<UserProgress, 'wordProgress' | 'completedLessonIds'>,
): PracticeMode {
  return isLessonComplete(lesson, progress) ? 'study' : 'daily';
}
