import test from 'node:test';
import assert from 'node:assert/strict';
import { createPracticeQuestions, isAcceptedAnswer } from '../src/utils/practice.ts';
import { makeWord } from './helpers.ts';

const words = [
  makeWord('a', { japanese: '学校', kanaReading: 'がっこう', romaji: 'gakkou', meaning: '학교', category: '장소·여행', examples: [{ japanese: '学校に行く。', korean: '학교에 가다.' }] }),
  makeWord('b', { japanese: '先生', kanaReading: 'せんせい', romaji: 'sensei', meaning: '선생님', category: '기타' }),
  makeWord('c', { japanese: '猫', kanaReading: 'ねこ', romaji: 'neko', meaning: '고양이', category: '동물' }),
  makeWord('d', { japanese: '犬', kanaReading: 'いぬ', romaji: 'inu', meaning: '개', category: '동물' }),
  makeWord('e', { japanese: '本', kanaReading: 'ほん', romaji: 'hon', meaning: '책', category: '일상·사물' }),
];

test('객관식 문제는 정답을 포함하고 최대 네 개의 중복 없는 보기를 만든다', () => {
  const [question] = createPracticeQuestions('multiple-choice', [words[0]], words);
  assert.equal(question.kind, 'multiple-choice');
  assert.ok(question.options.includes(question.answer));
  assert.ok(question.options.length <= 4);
  assert.equal(new Set(question.options).size, question.options.length);
});

test('듣기·역방향·입력 문제를 생성한다', () => {
  const listening = createPracticeQuestions('listening', [words[0]], words)[0];
  const reverse = createPracticeQuestions('reverse', [words[0]], words)[0];
  const typing = createPracticeQuestions('typing', [words[0]], words)[0];
  assert.equal(listening.kind, 'listening');
  assert.equal(reverse.answer, '学校');
  assert.equal(typing.answer, 'がっこう');
});

test('입력 채점은 가나, 가타카나, 로마자 표기를 허용한다', () => {
  assert.equal(isAcceptedAnswer('がっこう', words[0]), true);
  assert.equal(isAcceptedAnswer('ガッコウ', words[0]), true);
  assert.equal(isAcceptedAnswer('gakkou', words[0]), true);
  assert.equal(isAcceptedAnswer('gakko', words[0]), false);
  assert.equal(isAcceptedAnswer('sensei', words[1]), true);
});

test('예문 빈칸 모드는 예문이 있는 단어만 출제한다', () => {
  const questions = createPracticeQuestions('cloze', words, words);
  assert.equal(questions.length, 1);
  assert.equal(questions[0].kind, 'cloze');
  assert.ok(questions[0].prompt.includes('____'));
  assert.equal(questions[0].answer, '学校');
});

test('일일 학습은 문제 유형을 순환하고 예문이 없으면 기본 퀴즈로 대체한다', () => {
  const questions = createPracticeQuestions('daily', words.slice(0, 3), words);
  assert.deepEqual(questions.map((question) => question.kind), ['multiple-choice', 'reverse', 'listening']);
  const fourth = createPracticeQuestions('daily', words.slice(0, 4), words)[3];
  assert.equal(fourth.kind, 'typing');
  const fifth = createPracticeQuestions('daily', words, words)[4];
  assert.equal(fifth.kind, 'multiple-choice');
});
