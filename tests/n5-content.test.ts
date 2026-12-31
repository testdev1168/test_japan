// N5 문법·지문·모의시험 데이터의 범위와 문제 무결성을 검증하는 테스트
import test from 'node:test';
import assert from 'node:assert/strict';
import { GRAMMAR_LESSONS } from '../src/data/n5/grammar.ts';
import { READING_PASSAGES } from '../src/data/n5/reading.ts';
import { MOCK_EXAM } from '../src/data/n5/mock-exam.ts';

test('문법 20항목과 44문제는 고유 ID와 정답·해설을 갖는다', () => {
  assert.equal(GRAMMAR_LESSONS.length, 20);
  const questions = GRAMMAR_LESSONS.flatMap((lesson) => lesson.questions);
  assert.equal(questions.length, 44);
  assert.equal(new Set(questions.map((question) => question.id)).size, questions.length);
  for (const lesson of GRAMMAR_LESSONS) {
    assert.equal(lesson.reviewStatus, 'ai_draft');
    assert.ok(lesson.examples.length >= 2, lesson.id);
    for (const example of lesson.examples) assert.ok(example.reading, `${lesson.id} 예문 읽기`);
    assert.ok(lesson.questions.length >= 2, lesson.id);
  }
  const nuanced = GRAMMAR_LESSONS.filter((lesson) => lesson.id === 'particle-ga' || lesson.id === 'particle-kara-made');
  assert.equal(nuanced.length, 2);
  for (const lesson of nuanced) assert.equal(lesson.questions.length, 4, lesson.id);
  for (const question of questions) {
    assert.match(question.id, /^[a-z0-9-]+$/, question.id);
    assert.ok(question.options.includes(question.answer), question.id);
    assert.equal(new Set(question.options).size, question.options.length, question.id);
    assert.ok(question.explanation.length > 0, question.id);
  }
});

test('읽기·듣기 지문은 모드별로 3개씩과 고유한 12문제를 갖는다', () => {
  assert.equal(READING_PASSAGES.length, 6);
  assert.equal(READING_PASSAGES.filter((passage) => passage.mode === 'reading').length, 3);
  assert.equal(READING_PASSAGES.filter((passage) => passage.mode === 'listening').length, 3);
  const questions = READING_PASSAGES.flatMap((passage) => passage.questions);
  assert.equal(questions.length, 12);
  assert.equal(new Set(questions.map((question) => question.id)).size, questions.length);
  for (const passage of READING_PASSAGES) {
    assert.equal(passage.reviewStatus, 'ai_draft');
    assert.ok(passage.japanese.length > 0);
    assert.ok(passage.korean.length > 0);
  }
  for (const question of questions) {
    assert.ok(question.options.includes(question.answer), question.id);
    assert.equal(new Set(question.options).size, question.options.length, question.id);
  }
});

test('미니 모의시험은 영역별 5문항씩 총 20문항으로 구성된다', () => {
  assert.equal(MOCK_EXAM.questions.length, 20);
  assert.equal(MOCK_EXAM.timeLimitSeconds, 900);
  assert.equal(MOCK_EXAM.reviewStatus, 'ai_draft');
  assert.equal(new Set(MOCK_EXAM.questions.map((question) => question.id)).size, 20);
  for (const section of ['vocabulary', 'grammar', 'reading', 'listening']) {
    assert.equal(MOCK_EXAM.questions.filter((question) => question.section === section).length, 5, section);
  }
  for (const question of MOCK_EXAM.questions) {
    assert.ok(question.options.includes(question.answer), question.id);
    assert.equal(new Set(question.options).size, question.options.length, question.id);
    if (question.section === 'listening') assert.ok(question.audioText, question.id);
    if (question.section === 'reading') assert.ok(question.passageJapanese, question.id);
  }
});
