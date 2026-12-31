// 드릴 문제의 보기 배치·입력 정규화·채점을 담당하는 공통 모듈
import type { DrillQuestion } from '../types/drill.ts';

export function pickDistractors(answer: string, pool: string[], seed: number, count = 3): string[] {
  const candidates = [...new Set(pool)].filter((value) => value !== answer);
  const picked: string[] = [];
  if (candidates.length === 0) return picked;
  let cursor = Math.abs(seed) % candidates.length;
  while (picked.length < count && picked.length < candidates.length) {
    const candidate = candidates[cursor % candidates.length];
    if (!picked.includes(candidate)) picked.push(candidate);
    cursor += 1;
  }
  return picked;
}

export function arrangeOptions(answer: string, distractors: string[], seed: number): string[] {
  const options = [...distractors];
  options.splice(Math.abs(seed) % (distractors.length + 1), 0, answer);
  return options;
}

export function normalizeDrillInput(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/gu, '').replace(/[・、。,.]/gu, '');
}

export function isDrillAnswerCorrect(question: DrillQuestion, input: string): boolean {
  const normalized = normalizeDrillInput(input);
  if (normalized.length === 0) return false;
  const candidates = [question.answer, ...(question.accepts ?? [])];
  return candidates.some((candidate) => normalizeDrillInput(candidate) === normalized);
}
