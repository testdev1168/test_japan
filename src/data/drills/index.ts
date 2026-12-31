// 연습 드릴 묶음을 한곳에서 조회하는 모듈
import type { DrillKind, DrillSet } from '../../types/drill.ts';
import { NUMBERS_DRILL } from './numbers.ts';
import { COUNTERS_DRILL } from './counters.ts';
import { DEMONSTRATIVES_DRILL } from './demonstratives.ts';
import { CONJUGATIONS_DRILL } from './conjugations.ts';
import { KANA_DRILL } from './kana.ts';
import { DICTATION_DRILL } from './dictation.ts';

export const DRILL_SETS: DrillSet[] = [
  NUMBERS_DRILL,
  COUNTERS_DRILL,
  DEMONSTRATIVES_DRILL,
  CONJUGATIONS_DRILL,
  KANA_DRILL,
  DICTATION_DRILL,
];

export function getDrillSet(kind: DrillKind): DrillSet | undefined {
  return DRILL_SETS.find((set) => set.kind === kind);
}
