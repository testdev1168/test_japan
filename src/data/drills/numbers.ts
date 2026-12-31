// 시·분 읽기 드릴 — 숫자 읽기의 불규칙을 반복해 익히는 문제 모음
import type { DrillQuestion, DrillSet } from '../../types/drill.ts';
import { arrangeOptions, pickDistractors } from '../../utils/drill.ts';

const HOURS: Array<{ hour: number; reading: string; note?: string }> = [
  { hour: 1, reading: 'いちじ' },
  { hour: 2, reading: 'にじ' },
  { hour: 3, reading: 'さんじ' },
  { hour: 4, reading: 'よじ', note: '「よんじ」라고 하지 않습니다.' },
  { hour: 5, reading: 'ごじ' },
  { hour: 6, reading: 'ろくじ' },
  { hour: 7, reading: 'しちじ', note: '「ななじ」라고 해도 통합니다.' },
  { hour: 8, reading: 'はちじ' },
  { hour: 9, reading: 'くじ', note: '「きゅうじ」라고 하지 않습니다.' },
  { hour: 10, reading: 'じゅうじ' },
  { hour: 11, reading: 'じゅういちじ' },
  { hour: 12, reading: 'じゅうにじ' },
];

const MINUTES: Array<{ minute: number; reading: string; note?: string }> = [
  { minute: 1, reading: 'いっぷん' },
  { minute: 2, reading: 'にふん' },
  { minute: 3, reading: 'さんぷん', note: '「ぷん」으로 읽습니다.' },
  { minute: 4, reading: 'よんぷん' },
  { minute: 5, reading: 'ごふん' },
  { minute: 6, reading: 'ろっぷん' },
  { minute: 7, reading: 'ななふん' },
  { minute: 8, reading: 'はっぷん' },
  { minute: 9, reading: 'きゅうふん' },
  { minute: 10, reading: 'じゅっぷん' },
];

const HOUR_POOL = HOURS.map((item) => item.reading);
const MINUTE_POOL = MINUTES.map((item) => item.reading);

function hourQuestions(): DrillQuestion[] {
  return HOURS.map((item, index) => ({
    id: `time-hour-${item.hour}`,
    prompt: `${item.hour}時`,
    hint: '몇 시인지 일본어로 읽어 보세요.',
    options: arrangeOptions(item.reading, pickDistractors(item.reading, HOUR_POOL, index + 1), index),
    answer: item.reading,
    accepts: item.hour === 7 ? ['ななじ'] : undefined,
    explanation: `${item.hour}時는 「${item.reading}」로 읽습니다.${item.note ? ` ${item.note}` : ''}`,
  }));
}

function minuteQuestions(): DrillQuestion[] {
  return MINUTES.map((item, index) => ({
    id: `time-minute-${item.minute}`,
    prompt: `${item.minute}分`,
    hint: '몇 분인지 일본어로 읽어 보세요.',
    options: arrangeOptions(item.reading, pickDistractors(item.reading, MINUTE_POOL, index + 2), index),
    answer: item.reading,
    explanation: `${item.minute}分는 「${item.reading}」로 읽습니다.${item.note ? ` ${item.note}` : ''}`,
  }));
}

export const NUMBERS_DRILL: DrillSet = {
  kind: 'numbers',
  title: '숫자·시·분 읽기',
  description: '4時=よじ, 9時=くじ처럼 헷갈리는 시·분 읽기를 4지선다로 확인해요.',
  mode: 'choice',
  table: {
    headers: ['구분', '읽기'],
    rows: [
      { label: '時', cells: HOURS.map((item) => `${item.hour}時 ${item.reading}`) },
      { label: '分', cells: MINUTES.map((item) => `${item.minute}分 ${item.reading}`) },
    ],
  },
  questions: [...hourQuestions(), ...minuteQuestions()],
};
