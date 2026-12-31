// 가나 변환 드릴 — 히라가나와 가타카나를 서로 바꿔 보는 문제 모음
import type { DrillQuestion, DrillSet } from '../../types/drill.ts';
import { arrangeOptions, pickDistractors } from '../../utils/drill.ts';
import { HIRAGANA, KATAKANA } from '../kana.ts';

const PAIRS = HIRAGANA.map((char, index) => ({ hiragana: char.kana, katakana: KATAKANA[index].kana }));
const KATAKANA_POOL = PAIRS.map((pair) => pair.katakana);

function toKatakanaQuestions(): DrillQuestion[] {
  return PAIRS.filter((_, index) => index % 3 === 0).map((pair, index) => ({
    id: `kana-to-katakana-${pair.hiragana}`,
    prompt: pair.hiragana,
    hint: '이 히라가나를 가타카나로 바꾸면?',
    options: arrangeOptions(pair.katakana, pickDistractors(pair.katakana, KATAKANA_POOL, index + 1), index),
    answer: pair.katakana,
    explanation: `${pair.hiragana}의 가타카나는 ${pair.katakana}입니다.`,
  }));
}

export const KANA_DRILL: DrillSet = {
  kind: 'kana',
  title: '가나 변환',
  description: '히라가나를 보고 같은 소리의 가타카나를 골라요.',
  mode: 'choice',
  questions: toKatakanaQuestions(),
};
