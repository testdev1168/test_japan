// 한자 학습 데이터 — 기초 한자의 음·훈과 예시 단어, 읽기 문제
import type { DrillQuestion } from '../types/drill.ts';
import { arrangeOptions, pickDistractors } from '../utils/drill.ts';

export interface KanjiEntry {
  id: string;
  kanji: string;
  onyomi: string;
  kunyomi: string;
  meaning: string;
  strokeCount: number;
  examples: Array<{ japanese: string; korean: string }>;
}

export const KANJI: KanjiEntry[] = [
  { id: 'kanji-nichi', kanji: '日', onyomi: 'ニチ・ジツ', kunyomi: 'ひ・か', meaning: '날, 해', strokeCount: 4, examples: [{ japanese: '日曜日', korean: '일요일' }, { japanese: '毎日', korean: '매일' }] },
  { id: 'kanji-tsuki', kanji: '月', onyomi: 'ゲツ・ガツ', kunyomi: 'つき', meaning: '달, 월', strokeCount: 4, examples: [{ japanese: '月曜日', korean: '월요일' }, { japanese: '今月', korean: '이번 달' }] },
  { id: 'kanji-hi', kanji: '火', onyomi: 'カ', kunyomi: 'ひ', meaning: '불', strokeCount: 4, examples: [{ japanese: '火曜日', korean: '화요일' }, { japanese: '火ようび', korean: '화요일' }] },
  { id: 'kanji-mizu', kanji: '水', onyomi: 'スイ', kunyomi: 'みず', meaning: '물', strokeCount: 4, examples: [{ japanese: '水曜日', korean: '수요일' }, { japanese: 'お水', korean: '물' }] },
  { id: 'kanji-ki', kanji: '木', onyomi: 'モク・ボク', kunyomi: 'き', meaning: '나무', strokeCount: 4, examples: [{ japanese: '木曜日', korean: '목요일' }, { japanese: '木', korean: '나무' }] },
  { id: 'kanji-kane', kanji: '金', onyomi: 'キン', kunyomi: 'かね', meaning: '쇠, 돈', strokeCount: 8, examples: [{ japanese: '金曜日', korean: '금요일' }, { japanese: 'お金', korean: '돈' }] },
  { id: 'kanji-tsuchi', kanji: '土', onyomi: 'ド・ト', kunyomi: 'つち', meaning: '흙, 땅', strokeCount: 3, examples: [{ japanese: '土曜日', korean: '토요일' }, { japanese: '土地', korean: '토지' }] },
  { id: 'kanji-hito', kanji: '人', onyomi: 'ジン・ニン', kunyomi: 'ひと', meaning: '사람', strokeCount: 2, examples: [{ japanese: '日本人', korean: '일본인' }, { japanese: '三人', korean: '세 명' }] },
  { id: 'kanji-oo', kanji: '大', onyomi: 'ダイ・タイ', kunyomi: 'おお', meaning: '크다', strokeCount: 3, examples: [{ japanese: '大学', korean: '대학' }, { japanese: '大きい', korean: '크다' }] },
  { id: 'kanji-chii', kanji: '小', onyomi: 'ショウ', kunyomi: 'ちい', meaning: '작다', strokeCount: 3, examples: [{ japanese: '小学校', korean: '초등학교' }, { japanese: '小さい', korean: '작다' }] },
  { id: 'kanji-yama', kanji: '山', onyomi: 'サン', kunyomi: 'やま', meaning: '산', strokeCount: 3, examples: [{ japanese: '富士山', korean: '후지산' }, { japanese: '山', korean: '산' }] },
  { id: 'kanji-kawa', kanji: '川', onyomi: 'セン', kunyomi: 'かわ', meaning: '내, 강', strokeCount: 3, examples: [{ japanese: '川', korean: '강' }, { japanese: '小川', korean: '개울' }] },
  { id: 'kanji-kuchi', kanji: '口', onyomi: 'コウ', kunyomi: 'くち', meaning: '입', strokeCount: 3, examples: [{ japanese: '入口', korean: '입구' }, { japanese: '口', korean: '입' }] },
  { id: 'kanji-me', kanji: '目', onyomi: 'モク', kunyomi: 'め', meaning: '눈', strokeCount: 5, examples: [{ japanese: '目', korean: '눈' }, { japanese: '一つ目', korean: '첫 번째' }] },
  { id: 'kanji-te', kanji: '手', onyomi: 'シュ', kunyomi: 'て', meaning: '손', strokeCount: 4, examples: [{ japanese: '手紙', korean: '편지' }, { japanese: '手', korean: '손' }] },
  { id: 'kanji-ue', kanji: '上', onyomi: 'ジョウ', kunyomi: 'うえ', meaning: '위', strokeCount: 3, examples: [{ japanese: '上手', korean: '능숙함' }, { japanese: '机の上', korean: '책상 위' }] },
  { id: 'kanji-shita', kanji: '下', onyomi: 'カ・ゲ', kunyomi: 'した', meaning: '아래', strokeCount: 3, examples: [{ japanese: '地下鉄', korean: '지하철' }, { japanese: '下', korean: '아래' }] },
  { id: 'kanji-naka', kanji: '中', onyomi: 'チュウ', kunyomi: 'なか', meaning: '가운데, 안', strokeCount: 4, examples: [{ japanese: '中国', korean: '중국' }, { japanese: '中', korean: '안' }] },
  { id: 'kanji-gaku', kanji: '学', onyomi: 'ガク', kunyomi: 'まな', meaning: '배우다', strokeCount: 8, examples: [{ japanese: '学生', korean: '학생' }, { japanese: '大学', korean: '대학' }] },
  { id: 'kanji-kou', kanji: '校', onyomi: 'コウ', kunyomi: '', meaning: '학교', strokeCount: 10, examples: [{ japanese: '学校', korean: '학교' }, { japanese: '高校', korean: '고등학교' }] },
];

const ONYOMI_POOL = KANJI.map((entry) => entry.onyomi);
const KUNYOMI_POOL = KANJI.filter((entry) => entry.kunyomi.length > 0).map((entry) => entry.kunyomi);

export function createKanjiQuiz(): DrillQuestion[] {
  const questions: DrillQuestion[] = [];
  KANJI.forEach((entry, index) => {
    questions.push({
      id: `kanji-on-${entry.kanji}`,
      prompt: `${entry.kanji} (${entry.meaning})`,
      hint: '음독(音読み)을 고르세요.',
      options: arrangeOptions(entry.onyomi, pickDistractors(entry.onyomi, ONYOMI_POOL, index + 1), index),
      answer: entry.onyomi,
      explanation: `${entry.kanji}의 음독은 「${entry.onyomi}」입니다. 예: ${entry.examples[0].japanese}(${entry.examples[0].korean})`,
    });
    if (entry.kunyomi) {
      questions.push({
        id: `kanji-kun-${entry.kanji}`,
        prompt: `${entry.kanji} (${entry.meaning})`,
        hint: '훈독(訓読み)을 고르세요.',
        options: arrangeOptions(entry.kunyomi, pickDistractors(entry.kunyomi, KUNYOMI_POOL, index + 2), index),
        answer: entry.kunyomi,
        explanation: `${entry.kanji}의 훈독은 「${entry.kunyomi}」입니다. 예: ${entry.examples[0].japanese}(${entry.examples[0].korean})`,
      });
    }
  });
  return questions;
}
