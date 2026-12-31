// 지시어 드릴 — こ·そ·あ·ど 계열을 표로 비교하고 문장에 넣는 문제 모음
import type { DrillQuestion, DrillSet, DrillTable } from '../../types/drill.ts';
import { arrangeOptions, pickDistractors } from '../../utils/drill.ts';

interface DemonstrativeColumn {
  label: string;
  cue: Record<string, string>;
  template: string;
}

const ROWS = [
  { key: 'こ', label: '가까운 것' },
  { key: 'そ', label: '조금 떨어진 것' },
  { key: 'あ', label: '멀리 있는 것' },
  { key: 'ど', label: '어느 것인지 물을 때' },
];

const COLUMNS: Array<DemonstrativeColumn & { values: Record<string, string> }> = [
  {
    label: '명사 수식',
    values: { こ: 'この', そ: 'その', あ: 'あの', ど: 'どの' },
    cue: {},
    template: '___ 本は私のです。',
  },
  {
    label: '사물',
    values: { こ: 'これ', そ: 'それ', あ: 'あれ', ど: 'どれ' },
    cue: {},
    template: '___ は私のかばんです。',
  },
  {
    label: '장소',
    values: { こ: 'ここ', そ: 'そこ', あ: 'あそこ', ど: 'どこ' },
    cue: {},
    template: '___ が図書館です。',
  },
  {
    label: '방향',
    values: { こ: 'こちら', そ: 'そちら', あ: 'あちら', ど: 'どちら' },
    cue: {},
    template: '受付は ___ ですか。',
  },
];

const ALL_VALUES = COLUMNS.flatMap((column) => Object.values(column.values));

function questions(): DrillQuestion[] {
  const built: DrillQuestion[] = [];
  COLUMNS.forEach((column, columnIndex) => {
    ROWS.forEach((row, rowIndex) => {
      const answer = column.values[row.key];
      const seed = columnIndex * 4 + rowIndex + 1;
      built.push({
        id: `demonstrative-${columnIndex}-${row.key}`,
        prompt: column.template,
        hint: `${column.label} · ${row.label}에 맞는 말을 고르세요.`,
        options: arrangeOptions(answer, pickDistractors(answer, ALL_VALUES, seed), seed),
        answer,
        explanation: `${column.label}에서 ${row.label}은 「${answer}」입니다.`,
      });
    });
  });
  return built;
}

const table: DrillTable = {
  headers: ['구분', ...COLUMNS.map((column) => column.label)],
  rows: ROWS.map((row) => ({
    label: `${row.key} (${row.label})`,
    cells: COLUMNS.map((column) => `${column.values[row.key]} (${column.label})`),
  })),
};

export const DEMONSTRATIVES_DRILL: DrillSet = {
  kind: 'demonstratives',
  title: '지시어 (こそあど)',
  description: 'この·これ·ここ·こちら처럼 거리와 쓰임에 따라 달라지는 지시어를 표로 비교해요.',
  mode: 'choice',
  table,
  questions: questions(),
};
