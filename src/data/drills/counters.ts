// 조수사 드릴 — 사람·나이·개수·장수를 세는 말과 고유 수사를 익히는 문제 모음
import type { DrillQuestion, DrillSet, DrillTable } from '../../types/drill.ts';
import { arrangeOptions, pickDistractors } from '../../utils/drill.ts';

interface CounterRow {
  label: string;
  unit: string;
  readings: Array<[number, string, string?]>;
}

const COUNTERS: CounterRow[] = [
  {
    label: '사람 수',
    unit: '人',
    readings: [
      [1, 'ひとり', '「いちにん」이라고 하지 않습니다.'],
      [2, 'ふたり', '「ににん」이라고 하지 않습니다.'],
      [3, 'さんにん'],
      [4, 'よにん'],
      [5, 'ごにん'],
      [6, 'ろくにん'],
      [7, 'ななにん'],
      [8, 'はちにん'],
      [9, 'きゅうにん'],
      [10, 'じゅうにん'],
    ],
  },
  {
    label: '나이',
    unit: '歳',
    readings: [
      [1, 'いっさい'],
      [2, 'にさい'],
      [3, 'さんさい'],
      [4, 'よんさい'],
      [5, 'ごさい'],
      [6, 'ろくさい'],
      [7, 'ななさい'],
      [8, 'はっさい'],
      [9, 'きゅうさい'],
      [10, 'じゅっさい'],
      [20, 'はたち', '20歳만 「はたち」로 읽습니다.'],
    ],
  },
  {
    label: '개수',
    unit: '個',
    readings: [
      [1, 'いっこ'],
      [2, 'にこ'],
      [3, 'さんこ'],
      [4, 'よんこ'],
      [5, 'ごこ'],
      [6, 'ろっこ'],
      [7, 'ななこ'],
      [8, 'はっこ'],
      [9, 'きゅうこ'],
      [10, 'じゅっこ'],
    ],
  },
  {
    label: '장수',
    unit: '枚',
    readings: [
      [1, 'いちまい'],
      [2, 'にまい'],
      [3, 'さんまい'],
      [4, 'よんまい'],
      [5, 'ごまい'],
      [6, 'ろくまい'],
      [7, 'ななまい'],
      [8, 'はちまい'],
      [9, 'きゅうまい'],
      [10, 'じゅうまい'],
    ],
  },
];

export const NATIVE_NUMBERS: Array<[number, string]> = [
  [1, 'ひとつ'],
  [2, 'ふたつ'],
  [3, 'みっつ'],
  [4, 'よっつ'],
  [5, 'いつつ'],
  [6, 'むっつ'],
  [7, 'ななつ'],
  [8, 'やっつ'],
  [9, 'ここのつ'],
  [10, 'とお'],
];

const COUNTER_POOL = COUNTERS.flatMap((counter) => counter.readings.map(([, reading]) => reading));
const NATIVE_POOL = NATIVE_NUMBERS.map(([, reading]) => reading);

function counterQuestions(): DrillQuestion[] {
  const questions: DrillQuestion[] = [];
  COUNTERS.forEach((counter, counterIndex) => {
    counter.readings.forEach(([count, reading, note], index) => {
      const seed = counterIndex * 7 + index + 1;
      questions.push({
        id: `counter-${counter.unit}-${count}`,
        prompt: `${count}${counter.unit}`,
        hint: `${counter.label}를 세는 말이에요.`,
        options: arrangeOptions(reading, pickDistractors(reading, COUNTER_POOL, seed), seed),
        answer: reading,
        explanation: `${count}${counter.unit}는 「${reading}」로 읽습니다.${note ? ` ${note}` : ''}`,
      });
    });
  });
  return questions;
}

function nativeNumberQuestions(): DrillQuestion[] {
  return NATIVE_NUMBERS.map(([count, reading], index) => ({
    id: `native-${count}`,
    prompt: `물건 ${count}개 (고유 수사)`,
    hint: 'ひとつ·ふたつ처럼 세는 고유 수사를 골라 보세요.',
    options: arrangeOptions(reading, pickDistractors(reading, NATIVE_POOL, index + 3), index),
    answer: reading,
    explanation: `고유 수사로 ${count}개는 「${reading}」입니다.`,
  }));
}

const table: DrillTable = {
  headers: ['구분', '1', '2', '3', '4', '5'],
  rows: COUNTERS.map((counter) => ({
    label: `${counter.label} (${counter.unit})`,
    cells: counter.readings
      .slice(0, 5)
      .map(([count, reading]) => `${count}${counter.unit} ${reading}`),
  })),
};

export const COUNTERS_DRILL: DrillSet = {
  kind: 'counters',
  title: '조수사',
  description: '사람·나이·개수·장수 세는 말과 ひとつ~とお 고유 수사를 구분해요.',
  mode: 'choice',
  table,
  questions: [...counterQuestions(), ...nativeNumberQuestions()],
};
