import test from 'node:test';
import assert from 'node:assert/strict';
import { isEditableTarget, ratingForKeyboardKey } from '../src/utils/keyboard.ts';

test('숫자 키는 네 가지 SRS 평가에 대응한다', () => {
  assert.equal(ratingForKeyboardKey('1'), 'again');
  assert.equal(ratingForKeyboardKey('2'), 'hard');
  assert.equal(ratingForKeyboardKey('3'), 'good');
  assert.equal(ratingForKeyboardKey('4'), 'easy');
  assert.equal(ratingForKeyboardKey('5'), null);
  assert.equal(ratingForKeyboardKey(' '), null);
});

test('입력 중에는 단축키를 막고 비활성화된 답안 입력에서는 허용한다', () => {
  assert.equal(isEditableTarget({ tagName: 'INPUT' }), true);
  assert.equal(isEditableTarget({ tagName: 'TEXTAREA' }), true);
  assert.equal(isEditableTarget({ tagName: 'INPUT', disabled: true }), false);
  assert.equal(isEditableTarget({ tagName: 'DIV', isContentEditable: true }), true);
  assert.equal(isEditableTarget({ tagName: 'BUTTON' }), false);
  assert.equal(isEditableTarget(null), false);
});
