// 받아쓰기 드릴 — 음성을 듣고 단어를 입력하는 문제 모음
import type { DrillQuestion, DrillSet } from '../../types/drill.ts';
import { ALL_WORDS } from '../index.ts';

const DICTATION_WORDS = ALL_WORDS.filter((_, index) => index % 37 === 0).slice(0, 12);

function questions(): DrillQuestion[] {
  return DICTATION_WORDS.map((word) => ({
    id: `dictation-${word.id}`,
    prompt: '음성을 듣고 단어를 입력하세요.',
    hint: `${word.category} · 뜻: ${word.meaning}. 히라가나 또는 로마자로 입력할 수 있어요.`,
    audio: word.japanese,
    answer: word.kanaReading,
    accepts: [word.romaji, word.japanese],
    explanation: `${word.japanese}(${word.kanaReading}) — ${word.meaning}`,
  }));
}

export const DICTATION_DRILL: DrillSet = {
  kind: 'dictation',
  title: '받아쓰기',
  description: '일본어 음성을 듣고 히라가나나 로마자로 입력해요. 음성이 재생되지 않으면 스피커 버튼을 눌러 주세요.',
  mode: 'typing',
  questions: questions(),
};
