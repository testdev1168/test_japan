// 배치별 AI 예문 초안을 중복 검사와 함께 병합하는 모듈
import type { WordExample } from '../../types/index.ts';
import { BATCH_01_EXAMPLES } from './batch-01.ts';
import { BATCH_02_EXAMPLES } from './batch-02.ts';
import { BATCH_03_EXAMPLES } from './batch-03.ts';
import { BATCH_04_EXAMPLES } from './batch-04.ts';
import { BATCH_05_EXAMPLES } from './batch-05.ts';
import { BATCH_06_EXAMPLES } from './batch-06.ts';

const BATCHES = [
  BATCH_01_EXAMPLES,
  BATCH_02_EXAMPLES,
  BATCH_03_EXAMPLES,
  BATCH_04_EXAMPLES,
  BATCH_05_EXAMPLES,
  BATCH_06_EXAMPLES,
];

function mergeBatches(): Record<string, WordExample[]> {
  const merged: Record<string, WordExample[]> = {};
  for (const batch of BATCHES) {
    for (const [wordId, examples] of Object.entries(batch)) {
      if (merged[wordId]) throw new Error(`중복된 예문 단어 ID: ${wordId}`);
      merged[wordId] = examples;
    }
  }
  return merged;
}

export const EXPANDED_AI_DRAFT_EXAMPLES = mergeBatches();
