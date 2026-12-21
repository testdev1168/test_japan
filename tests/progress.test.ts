import test from 'node:test';
import assert from 'node:assert/strict';
import type { CurriculumLesson } from '../src/types/index.ts';
import { completeLessonIfNeeded } from '../src/utils/progress.ts';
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
