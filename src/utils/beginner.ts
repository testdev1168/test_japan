// 입문자용 첫 가나 학습 카드의 노출 조건을 계산하는 모듈
import type { UserProgress } from '../types/index.ts';

export function shouldShowBeginnerKanaCard(progress: UserProgress): boolean {
  if (progress.settings.level !== 'beginner') return false;
  return !Object.values(progress.dailyActivity).some((activity) => activity.kanaPractice > 0);
}
