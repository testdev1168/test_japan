// 일일 퀘스트 3개 — 대시보드에 표시 (현재는 오늘의 학습으로 대체됨, 데이터는 유지)
import type { Quest } from '@/types';

export const DAILY_QUESTS: Quest[] = [
  {
    id: 'q-daily-5',
    title: '단어 5개 암기',
    description: '오늘 단어 5개를 외웠어요 표시하세요.',
    target: 5,
    unit: 'words',
    rewardXp: 50,
    icon: '📖',
  },
  {
    id: 'q-daily-review',
    title: '복습 10회',
    description: 'TTS 발음 듣기로 10번 복습하세요.',
    target: 10,
    unit: 'reviews',
    rewardXp: 80,
    icon: '🔁',
  },
  {
    id: 'q-daily-quiz',
    title: '퀴즈 3문제 정답',
    description: '랜덤 단어 퀴즈에서 3문제를 맞히세요.',
    target: 3,
    unit: 'streak',
    rewardXp: 100,
    icon: '🎯',
  },
];
