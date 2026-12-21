// N5 듣기 지문 3개와 이해 문제를 담은 AI 초안 데이터
import type { ReadingPassage } from '../../types/n5.ts';

export const LISTENING_PASSAGES: ReadingPassage[] = [
  {
    id: 'listening-cafe', mode: 'listening', title: '카페에서',
    japanese: 'A：何を飲みますか。\nB：暖かいコーヒーをください。パンも食べます。\nA：はい、少々お待ちください。',
    korean: 'A: 무엇을 마시겠습니까?\nB: 따뜻한 커피를 주세요. 빵도 먹겠습니다.\nA: 네, 잠시만 기다려 주세요.',
    questions: [
      { id: 'l-cafe-1', prompt: 'B는 무엇을 마십니까?', options: ['따뜻한 커피', '차가운 물', '주스'], answer: '따뜻한 커피', explanation: 'B가 따뜻한 커피를 달라고 말했습니다.' },
      { id: 'l-cafe-2', prompt: 'B는 빵도 먹습니까?', options: ['네, 먹습니다', '아니요, 먹지 않습니다', '아직 모릅니다'], answer: '네, 먹습니다', explanation: 'B가 빵도 먹겠다고 말했습니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'listening-weekend', mode: 'listening', title: '주말 계획',
    japanese: '土曜日は友達と公園へ行きます。天気がいいでしょう。日曜日は家で本を読みます。',
    korean: '토요일에는 친구와 공원에 갑니다. 날씨가 좋을 것입니다. 일요일에는 집에서 책을 읽습니다.',
    questions: [
      { id: 'l-weekend-1', prompt: '토요일에 누구와 공원에 갑니까?', options: ['친구', '선생님', '혼자'], answer: '친구', explanation: '첫 문장에 친구와 공원에 간다고 나와 있습니다.' },
      { id: 'l-weekend-2', prompt: '일요일에는 무엇을 합니까?', options: ['집에서 책을 읽습니다', '공원에 갑니다', '일합니다'], answer: '집에서 책을 읽습니다', explanation: '마지막 문장에 일요일 계획이 나와 있습니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
  {
    id: 'listening-time', mode: 'listening', title: '시간 약속',
    japanese: '今日は六時に仕事が終わります。その後、駅で友達に会います。七時の電車に乗ります。',
    korean: '오늘은 여섯 시에 일이 끝납니다. 그 후에 역에서 친구를 만납니다. 일곱 시 전철을 탑니다.',
    questions: [
      { id: 'l-time-1', prompt: '일이 끝난 후에 어디에서 친구를 만납니까?', options: ['역', '회사', '카페'], answer: '역', explanation: '둘째 문장에 역에서 만난다고 나와 있습니다.' },
      { id: 'l-time-2', prompt: '몇 시 전철을 탑니까?', options: ['일곱 시', '여섯 시', '여덟 시'], answer: '일곱 시', explanation: '마지막 문장에 일곱 시 전철을 탄다고 나와 있습니다.' },
    ],
    reviewStatus: 'ai_draft',
  },
];
