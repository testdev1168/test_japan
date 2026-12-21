// 오늘의 학습 시작 상태와 레슨별 시작 모드 계산을 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import type { CurriculumLesson } from '../src/types/index.ts';
import { getDailyStartState, getLessonStartMode } from '../src/utils/daily-plan.ts';
import { makeProgress, makeWord } from './helpers.ts';

const lesson: CurriculumLesson = {
  id: 'lesson-1',
  category: '기타',
  index: 1,
  title: '테스트 레슨',
  wordIds: ['a'],
};

test('복습이 없어도 새 단어가 있으면 학습을 시작할 수 있다', () => {
  const plan = { words: [makeWord('new-word')] };
  assert.deepEqual(getDailyStartState(plan, 0), {
    canStart: true,
    label: '새 단어 학습하기 →',
  });
});

test('복습 단어가 있으면 복습 시작 문구를 사용한다', () => {
  const plan = { words: [makeWord('review-word')] };
  assert.deepEqual(getDailyStartState(plan, 1), {
    canStart: true,
    label: '지금 복습하기 →',
  });
});

test('새 단어와 복습 단어가 모두 없으면 시작을 막는다', () => {
  assert.deepEqual(getDailyStartState({ words: [] }, 0), {
    canStart: false,
    label: '학습할 단어가 없어요',
  });
});

test('완료하지 않은 레슨은 오늘의 학습 모드로 시작한다', () => {
  assert.equal(getLessonStartMode(lesson, makeProgress()), 'daily');
});

test('완료한 레슨은 단어 카드 복습 모드로 시작한다', () => {
  const progress = makeProgress({ completedLessonIds: [lesson.id] });
  assert.equal(getLessonStartMode(lesson, progress), 'study');
});
