// 학습 진행 상태 갱신과 레슨 완료 규칙을 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import type { CurriculumLesson } from '../src/types/index.ts';
import {
  completeLessonIfNeeded,
  reviewWordProgress,
  toggleMemorizedWord,
} from '../src/utils/progress.ts';
import { createWordProgress } from '../src/utils/srs.ts';
import { makeProgress } from './helpers.ts';

const lesson: CurriculumLesson = {
  id: 'lesson-1',
  category: '동사',
  index: 1,
  title: '테스트 레슨',
  wordIds: ['w-a', 'w-b'],
};

test('레슨 완료는 마지막 정답 상태와 같은 진행 객체에 원자적으로 반영한다', () => {
  const partial = makeProgress({
    wordProgress: {
      'w-a': { ...createWordProgress('w-a'), correctCount: 1 },
    },
  });
  assert.strictEqual(completeLessonIfNeeded(partial, lesson), partial);

  const complete = makeProgress({
    wordProgress: {
      'w-a': { ...createWordProgress('w-a'), correctCount: 1 },
      'w-b': { ...createWordProgress('w-b'), correctCount: 1 },
    },
  });
  const completed = completeLessonIfNeeded(complete, lesson);
  assert.deepEqual(completed.completedLessonIds, [lesson.id]);
  assert.strictEqual(completeLessonIfNeeded(completed, lesson), completed);
  assert.strictEqual(completeLessonIfNeeded(complete, null), complete);
});

test('암기 토글은 단어 상태와 당일 기록을 같은 진행 객체에 반영한다', () => {
  const initial = makeProgress();
  const added = toggleMemorizedWord(initial, 'w-a', '2026-01-01');
  assert.deepEqual(added.memorizedWordIds, ['w-a']);
  assert.equal(added.dailyActivity['2026-01-01'].memorized, 1);
  assert.deepEqual(initial.memorizedWordIds, []);
  assert.deepEqual(initial.dailyActivity, {});

  const removed = toggleMemorizedWord(added, 'w-a', '2026-01-01');
  assert.deepEqual(removed.memorizedWordIds, []);
  assert.equal(removed.dailyActivity['2026-01-01'].memorized, 0);
});

test('마지막 단어 리뷰는 레슨 완료도 같은 진행 객체에 반영한다', () => {
  const progress = makeProgress({
    wordProgress: {
      'w-a': { ...createWordProgress('w-a'), correctCount: 1 },
    },
  });
  const reviewed = reviewWordProgress(progress, 'w-b', 'good', lesson, '2026-01-01');
  assert.equal(reviewed.wordProgress['w-b'].correctCount, 1);
  assert.deepEqual(reviewed.completedLessonIds, [lesson.id]);
});

test('실제 오답은 좋은 SRS 평가와 별개로 오답과 학습 중 상태로 기록한다', () => {
  const reviewed = reviewWordProgress(makeProgress(), 'w-b', 'good', undefined, '2026-01-01', false);
  assert.equal(reviewed.wordProgress['w-b'].correctCount, 0);
  assert.equal(reviewed.wordProgress['w-b'].incorrectCount, 1);
  assert.equal(reviewed.wordProgress['w-b'].lastResult, 'incorrect');
  assert.equal(reviewed.wordProgress['w-b'].stage, 'learning');
  assert.equal(reviewed.wordProgress['w-b'].intervalDays, 1);
  assert.equal(reviewed.dailyActivity['2026-01-01'].quizCorrect, 0);
});

test('레슨 완료는 SRS 평가가 아니라 실제 정답 이력으로 판정한다', () => {
  const progress = makeProgress({
    wordProgress: {
      'w-a': { ...createWordProgress('w-a'), correctCount: 1 },
    },
  });
  const wrong = reviewWordProgress(progress, 'w-b', 'good', lesson, '2026-01-01', false);
  assert.deepEqual(wrong.completedLessonIds, []);

  const corrected = reviewWordProgress(wrong, 'w-b', 'again', lesson, '2026-01-02', true);
  assert.equal(corrected.wordProgress['w-b'].correctCount, 1);
  assert.equal(corrected.wordProgress['w-b'].lastResult, 'correct');
  assert.equal(corrected.wordProgress['w-b'].intervalDays, 0);
  assert.deepEqual(corrected.completedLessonIds, [lesson.id]);
});
