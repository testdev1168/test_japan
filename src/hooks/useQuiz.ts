import { useCallback, useMemo, useState } from 'react';
import type { QuizState, Word } from '@/types';
import { ALL_WORDS, getWordById } from '@/data';

const MAX_HEARTS = 3;
const CHOICE_COUNT = 4; // 4지선다

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

/** 현재 문제의 4지선다 생성 — 정답 단어 + 풀에서 뽑은 오답 3개 */
function makeOptions(word: Word, pool: Word[]): Word[] {
  const distractors = shuffle(pool.filter((w) => w.id !== word.id)).slice(0, CHOICE_COUNT - 1);
  return shuffle([word, ...distractors]);
}

const initialState = (): QuizState => ({
  wordIds: [],
  currentIndex: 0,
  options: [],
  maxHearts: MAX_HEARTS,
  hearts: MAX_HEARTS,
  correctCount: 0,
  selectedOption: null,
  feedback: null,
  gameOver: false,
});

/** 4지선다 퀴즈 상태 훅 — 카드로 단어를 보여주고 로마자 4지선다 중 하나를 고름 */
export function useQuiz(pool: Word[] = ALL_WORDS) {
  const [state, setState] = useState<QuizState>(initialState);

  const start = useCallback(() => {
    const source = pool.length > 0 ? pool : ALL_WORDS;
    const picked = shuffle(source);
    const first = picked[0];
    const maxHearts = Math.max(MAX_HEARTS, Math.ceil(picked.length / 6));
    setState({
      ...initialState(),
      wordIds: picked.map((w) => w.id),
      options: first ? makeOptions(first, picked) : [],
      hearts: maxHearts,
      maxHearts,
    });
  }, [pool]);

  const currentWord = useMemo(() => {
    const id = state.wordIds[state.currentIndex];
    return id ? getWordById(id) : undefined;
  }, [state.wordIds, state.currentIndex]);

  const selectOption = useCallback((optionId: string) => {
    setState((s) => {
      if (s.gameOver || s.feedback || !currentWord) return s;
      if (currentWord.id === optionId) {
        return { ...s, correctCount: s.correctCount + 1, selectedOption: optionId, feedback: 'correct' };
      }
      const hearts = s.hearts - 1;
      return {
        ...s,
        hearts,
        selectedOption: optionId,
        feedback: 'wrong',
        gameOver: hearts <= 0,
      };
    });
  }, [currentWord]);

  /** 다음 문제로 이동 (마지막 문제 이후면 gameOver) */
  const next = useCallback(() => {
    setState((s) => {
      if (s.gameOver) return s;
      const nextIndex = s.currentIndex + 1;
      if (nextIndex >= s.wordIds.length) {
        return { ...s, feedback: null, selectedOption: null, gameOver: true };
      }
      const word = getWordById(s.wordIds[nextIndex]);
      const poolWords = s.wordIds.map((id) => getWordById(id)).filter((w): w is Word => !!w);
      return {
        ...s,
        currentIndex: nextIndex,
        options: word ? makeOptions(word, poolWords) : [],
        selectedOption: null,
        feedback: null,
      };
    });
  }, []);

  return { state, currentWord, start, selectOption, next, MAX_HEARTS };
}
