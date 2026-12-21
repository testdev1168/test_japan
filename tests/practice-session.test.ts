// 학습 모드별 세션 생성과 빈 상태 안내를 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import type { CurriculumLesson, DailyPlan, Word } from '../src/types/index.ts';
import { buildPracticeSession } from '../src/utils/practice-session.ts';
import { createWordProgress } from '../src/utils/srs.ts';
import { makeProgress, makeWord } from './helpers.ts';

const lesson: CurriculumLesson = {
  id: 'lesson-1',
  category: '기타',
  index: 1,
  title: '테스트 레슨',
  wordIds: ['a', 'b'],
};

function dailyPlan(words: Word[]): DailyPlan {
  return {
    lesson: null,
    newWords: words,
    reviewWords: [],
    words,
    capacity: 10,
    newLimit: 5,
  };
}

test('일일 학습 세션은 일일 계획의 단어와 레슨 정보를 사용한다', () => {
  const words = [makeWord('a'), makeWord('b')];
  const result = buildPracticeSession({
    key: 1,
    mode: 'daily',
    progress: makeProgress(),
    dailyPlan: dailyPlan(words),
    lesson,
    allWords: words,
    random: () => 0.5,
  });
  assert.equal(result.notice, '');
  assert.equal(result.session?.questions.length, 2);
  assert.equal(result.session?.lesson, lesson);
});

test('단어 카드 세션은 문제 대신 학습 단어를 제공한다', () => {
  const words = [makeWord('a'), makeWord('b')];
  const result = buildPracticeSession({
    key: 2,
    mode: 'study',
    progress: makeProgress(),
    dailyPlan: dailyPlan([]),
    lesson,
    allWords: words,
    random: () => 0.5,
  });
  assert.deepEqual(result.session?.words?.map((word) => word.id), ['a', 'b']);
  assert.deepEqual(result.session?.questions, []);
});

test('오답노트는 틀린 횟수가 많은 단어를 먼저 출제한다', () => {
  const words = [makeWord('a'), makeWord('b'), makeWord('c')];
  const progress = makeProgress({
    wordProgress: {
      a: { ...createWordProgress('a'), incorrectCount: 1 },
      b: { ...createWordProgress('b'), incorrectCount: 2 },
      c: { ...createWordProgress('c'), incorrectCount: 3 },
    },
  });
  const result = buildPracticeSession({
    key: 3,
    mode: 'mistakes',
    progress,
    dailyPlan: dailyPlan([]),
    lesson: null,
    allWords: words,
    random: () => 0.5,
  });
  assert.deepEqual(result.session?.questions.map((question) => question.wordId), ['c', 'b', 'a']);
});

test('출제할 단어가 없으면 세션 대신 안내 문구를 반환한다', () => {
  const result = buildPracticeSession({
    key: 4,
    mode: 'daily',
    progress: makeProgress(),
    dailyPlan: dailyPlan([]),
    lesson: null,
    allWords: [],
  });
  assert.equal(result.session, null);
  assert.match(result.notice, /출제할 단어가 없어요/);
});
