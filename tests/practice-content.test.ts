import test from 'node:test';
import assert from 'node:assert/strict';
import { CONVERSATIONS, getConversation } from '../src/data/conversations.ts';
import { KANJI, createKanjiQuiz } from '../src/data/kanji.ts';
import { isDrillAnswerCorrect } from '../src/utils/drill.ts';

test('회화 6개는 대화 문장과 내용 확인 문제를 갖춘다', () => {
  assert.equal(CONVERSATIONS.length, 6);
  const ids = CONVERSATIONS.map((conversation) => conversation.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const conversation of CONVERSATIONS) {
    assert.ok(conversation.title.length > 0);
    assert.ok(conversation.situation.length > 0);
    assert.ok(conversation.lines.length >= 3, conversation.id);
    for (const line of conversation.lines) {
      assert.ok(line.japanese.length > 0, conversation.id);
      assert.ok(line.korean.length > 0, conversation.id);
      assert.ok(line.speaker === 'A' || line.speaker === 'B');
    }
    assert.ok(conversation.questions.length >= 1, conversation.id);
    for (const question of conversation.questions) {
      assert.equal(question.options.length, 4, question.id);
      assert.equal(new Set(question.options).size, 4, question.id);
      assert.ok(question.options.includes(question.answer), question.id);
      assert.ok(question.explanation.length > 0, question.id);
    }
  }
  assert.equal(getConversation('conversation-shop')?.title, '가게에서');
  assert.equal(getConversation('unknown'), undefined);
});

test('한자 20자는 음·훈·획수·예시를 갖추고 읽기 문제가 만들어진다', () => {
  assert.equal(KANJI.length, 20);
  const kanji = KANJI.map((entry) => entry.kanji);
  assert.equal(new Set(kanji).size, kanji.length);
  for (const entry of KANJI) {
    assert.ok(entry.onyomi.length > 0, entry.kanji);
    assert.ok(entry.meaning.length > 0, entry.kanji);
    assert.ok(entry.strokeCount > 0, entry.kanji);
    assert.ok(entry.examples.length >= 1, entry.kanji);
    for (const example of entry.examples) {
      assert.ok(example.japanese.includes(entry.kanji), `${entry.kanji}의 예시 단어: ${example.japanese}`);
      assert.ok(example.korean.length > 0, example.japanese);
    }
  }
});

test('한자 읽기 문제는 음독·훈독을 구분하고 정답을 포함한다', () => {
  const questions = createKanjiQuiz();
  assert.equal(questions.length, 39);
  assert.equal(new Set(questions.map((question) => question.id)).size, questions.length);
  for (const question of questions) {
    assert.equal(question.options?.length, 4, question.id);
    assert.equal(new Set(question.options).size, 4, question.id);
    assert.ok(question.options.includes(question.answer), question.id);
    assert.ok(isDrillAnswerCorrect(question, question.answer), question.id);
  }
  const on = questions.find((question) => question.id === 'kanji-on-学');
  assert.equal(on?.answer, 'ガク');
  const kun = questions.find((question) => question.id === 'kanji-kun-山');
  assert.equal(kun?.answer, 'やま');
  assert.equal(questions.some((question) => question.id === 'kanji-kun-校'), false);
});
