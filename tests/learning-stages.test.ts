import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_WORDS, CATEGORIES } from '../src/data/index.ts';
import { LESSON_SIZE, getCurriculum, getGoalDetails } from '../src/data/curriculum.ts';
import { LEARNING_STAGES } from '../src/data/learning-stages.ts';

const stageCurriculum = getCurriculum('stages');
const stageUnits = stageCurriculum.filter((unit) => /^\d{2}단계 /.test(unit.title));

test('단계 정의는 앱의 카테고리·품사 메타데이터만 참조한다', () => {
  assert.equal(LEARNING_STAGES.length, 10);
  assert.deepEqual(
    LEARNING_STAGES.map((stage) => stage.order),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  );
  const stagesIds = new Set<string>();
  const partsOfSpeech = new Set(ALL_WORDS.map((word) => word.partOfSpeech));
  for (const stage of LEARNING_STAGES) {
    assert.equal(stagesIds.has(stage.id), false, `중복된 단계 id: ${stage.id}`);
    stagesIds.add(stage.id);
    assert.ok(stage.title.length > 0);
    assert.ok(stage.focus.length > 0);
    assert.ok(stage.sources.length > 0);
    for (const source of stage.sources) {
      assert.ok(CATEGORIES.includes(source.category), `${stage.id}의 알 수 없는 카테고리: ${source.category}`);
      for (const partOfSpeech of source.partsOfSpeech ?? []) {
        assert.ok(partsOfSpeech.has(partOfSpeech), `${stage.id}의 알 수 없는 품사: ${partOfSpeech}`);
      }
    }
  }
});

test('단계별 코스는 01단계부터 10단계까지 순서대로 단위를 만든다', () => {
  assert.equal(getGoalDetails('stages').value, 'stages');
  assert.equal(stageUnits.length, 10);
  assert.deepEqual(
    stageUnits.map((unit) => unit.title.slice(0, 2)),
    ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'],
  );
  assert.equal(stageUnits[0].title, '01단계 인사와 첫 만남');
  assert.equal(stageUnits[0].lessons[0].title, '인사와 첫 만남 1단계');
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

test('단계별 단어는 저장된 목록이 아니라 규칙으로 계산된다', () => {
  for (const stage of LEARNING_STAGES) {
    const expected = ALL_WORDS.filter((word) => stage.sources.some((source) => (
      source.category === word.category
      && (!source.partsOfSpeech || source.partsOfSpeech.includes(word.partOfSpeech))
    )));
    const unit = stageUnits.find((candidate) => candidate.title.startsWith(String(stage.order).padStart(2, '0')));
    assert.ok(unit, `${stage.id} 단위가 없습니다`);
    const placed = unit.lessons.reduce((total, lesson) => total + lesson.wordIds.length, 0);
    assert.equal(placed, expected.length, `${stage.id}의 단어 수가 규칙 계산과 다릅니다`);
  }
});

test('단계별 코스 밖 목표의 기존 커리큘럼은 그대로 유지된다', () => {
  const jlpt = getCurriculum('jlpt');
  assert.equal(jlpt[0].title, '인사·표현');
  assert.equal(jlpt[0].lessons[0].title, '인사·표현 1단계');
  assert.equal(jlpt[0].lessons[0].id, '인사·표현-1');
});
