import test from 'node:test';
import assert from 'node:assert/strict';
import { addDaysToKey, daysBetweenKeys } from '../src/utils/date.ts';
import { createWordProgress, getDueWords, getReviewIntervalLabel, gradeReview } from '../src/utils/srs.ts';
import { makeWord } from './helpers.ts';

test('good 리뷰는 복습 간격을 점진적으로 늘린다', () => {
  const first = gradeReview(createWordProgress('w-1', '2026-01-01'), 'good', '2026-01-01');
  assert.equal(first.intervalDays, 1);
  assert.equal(first.dueDate, '2026-01-02');
  assert.equal(first.stage, 'learning');

  const second = gradeReview(first, 'good', '2026-01-02');
  assert.equal(second.intervalDays, 3);
  assert.equal(second.dueDate, '2026-01-05');
  assert.equal(second.stage, 'review');

  const third = gradeReview(second, 'good', '2026-01-05');
  assert.equal(third.intervalDays, 8);
  assert.equal(third.correctCount, 3);
});

test('again 리뷰는 간격과 연속 성공을 초기화하고 오답을 기록한다', () => {
  const learned = gradeReview(createWordProgress('w-1', '2026-01-01'), 'easy', '2026-01-01');
  const failed = gradeReview(learned, 'again', '2026-01-03');
  assert.equal(failed.intervalDays, 0);
  assert.equal(failed.repetitions, 0);
  assert.equal(failed.dueDate, '2026-01-03');
  assert.equal(failed.lapses, 1);
  assert.equal(failed.incorrectCount, 1);
  assert.equal(failed.lastResult, 'incorrect');
  assert.ok(failed.easeFactor < learned.easeFactor);
});

test('easy와 hard 리뷰는 난이도에 따라 다른 간격을 만든다', () => {
  const initial = createWordProgress('w-1', '2026-02-01');
  const easy = gradeReview(initial, 'easy', '2026-02-01');
  const hard = gradeReview(initial, 'hard', '2026-02-01');
  assert.equal(easy.intervalDays, 2);
  assert.equal(hard.intervalDays, 1);
  assert.ok(easy.easeFactor > initial.easeFactor);
  assert.ok(hard.easeFactor < initial.easeFactor);
});

test('SRS 버튼의 간격 문구는 하드코딩 대신 실제 리뷰 계산을 사용한다', () => {
  const initial = createWordProgress('w-1', '2026-03-01');
  assert.equal(getReviewIntervalLabel(initial, 'again', '2026-03-01'), '오늘');
  assert.equal(getReviewIntervalLabel(initial, 'hard', '2026-03-01'), '1일');
  assert.equal(getReviewIntervalLabel(initial, 'good', '2026-03-01'), '1일');
  assert.equal(getReviewIntervalLabel(initial, 'easy', '2026-03-01'), '2일');
  const second = gradeReview(initial, 'good', '2026-03-01');
  assert.equal(getReviewIntervalLabel(second, 'good', '2026-03-02'), '3일');
});

test('복습 대상은 기한순과 오답 많은 순으로 정렬한다', () => {
  const words = [makeWord('a'), makeWord('b'), makeWord('c')];
  const a = { ...createWordProgress('a', '2026-01-01'), lastReviewedAt: '2026-01-01', dueDate: '2026-01-03', incorrectCount: 1 };
  const b = { ...createWordProgress('b', '2026-01-01'), lastReviewedAt: '2026-01-01', dueDate: '2026-01-02', incorrectCount: 0 };
  const c = { ...createWordProgress('c', '2026-01-01'), lastReviewedAt: '2026-01-01', dueDate: '2026-01-02', incorrectCount: 3 };
  const due = getDueWords(words, { a, b, c }, '2026-01-04');
  assert.deepEqual(due.map((word) => word.id), ['c', 'b', 'a']);
});

test('날짜 계산은 월 경계와 현지 날짜를 유지한다', () => {
  assert.equal(addDaysToKey('2026-01-31', 1), '2026-02-01');
  assert.equal(addDaysToKey('2024-02-28', 1), '2024-02-29');
  assert.equal(daysBetweenKeys('2026-01-01', '2026-01-02'), 1);
});
