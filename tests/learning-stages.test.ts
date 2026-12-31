import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_WORDS } from '../src/data/index.ts';
import { LESSON_SIZE, getCurriculum, getGoalDetails } from '../src/data/curriculum.ts';
import { LEARNING_STAGES } from '../src/data/learning-stages.ts';
import { GRAMMAR_LESSONS } from '../src/data/n5/grammar.ts';

const stageCurriculum = getCurriculum('stages');
const stageUnits = stageCurriculum.filter((unit) => /^\d{2}단계 /.test(unit.title));

test('단계별 코스는 12단계 메타데이터와 참조가 모두 유효하다', () => {
  assert.equal(LEARNING_STAGES.length, 12);
  assert.deepEqual(
    LEARNING_STAGES.map((stage) => stage.order),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  );
  const grammarIds = new Set(GRAMMAR_LESSONS.map((lesson) => lesson.id));
  const wordIds = new Set(ALL_WORDS.map((word) => word.id));
  const stageIds = new Set<string>();
  for (const stage of LEARNING_STAGES) {
    assert.equal(stageIds.has(stage.id), false, `중복된 단계 id: ${stage.id}`);
    stageIds.add(stage.id);
    assert.ok(stage.title.length > 0);
    assert.ok(stage.focus.length > 0);
    for (const grammarId of stage.grammarIds) {
      assert.ok(grammarIds.has(grammarId), `${stage.id}의 알 수 없는 문법: ${grammarId}`);
    }
    for (const wordId of stage.wordIds) {
      assert.ok(wordIds.has(wordId), `${stage.id}의 알 수 없는 단어: ${wordId}`);
    }
  }
});

test('단계별 코스 커리큘럼은 01단계부터 12단계까지 순서대로 단위를 만든다', () => {
  assert.equal(getGoalDetails('stages').value, 'stages');
  assert.equal(stageUnits.length, 12);
  assert.deepEqual(
    stageUnits.map((unit) => unit.title.slice(0, 2)),
    ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'],
  );
  assert.equal(stageUnits[0].title, '01단계 인사말과 소개');
  assert.equal(stageUnits[0].lessons[0].title, '인사말과 소개 1단계');
  assert.ok(stageUnits.every((unit) => unit.lessons.every((lesson) => lesson.wordIds.length <= LESSON_SIZE)));
  assert.ok(stageUnits.every((unit) => unit.lessons.every((lesson) => lesson.wordIds.length > 0)));
});

test('단계별 코스는 모든 단어를 정확히 하나의 레슨에 배치한다', () => {
  const lessons = stageCurriculum.flatMap((unit) => unit.lessons);
  const placed = new Map<string, string>();
  for (const lesson of lessons) {
    for (const wordId of lesson.wordIds) {
      assert.equal(placed.has(wordId), false, `${wordId}가 ${placed.get(wordId)}와 ${lesson.id}에 중복됩니다`);
      placed.set(wordId, lesson.id);
    }
  }
  assert.equal(placed.size, ALL_WORDS.length);
  assert.equal(lessons.reduce((total, lesson) => total + lesson.wordIds.length, 0), ALL_WORDS.length);
  const lessonIds = lessons.map((lesson) => lesson.id);
  assert.equal(new Set(lessonIds).size, lessonIds.length);
});

test('단계별 코스 밖 목표의 기존 커리큘럼은 그대로 유지된다', () => {
  const jlpt = getCurriculum('jlpt');
  assert.equal(jlpt[0].title, '인사·표현');
  assert.equal(jlpt[0].lessons[0].title, '인사·표현 1단계');
  assert.equal(jlpt[0].lessons[0].id, '인사·표현-1');
});
