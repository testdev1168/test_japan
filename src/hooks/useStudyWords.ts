// 퀴즈 전 랜덤 단어 미리 보기 목록을 복원하고 저장하는 훅
import { useCallback, useEffect, useState } from 'react';
import type { Word } from '@/types';
import { QUIZ_STUDY_SIZE, getWordById, randomWords } from '@/data';
import { loadQuizStudyIds, saveQuizStudyIds } from '@/utils/storage';

export function useStudyWords() {
  const [studyWords, setStudyWords] = useState<Word[]>(() => {
    const saved = loadQuizStudyIds();
    if (saved && saved.length > 0) {
      const restored = saved.map(getWordById).filter((word): word is Word => !!word);
      if (restored.length > 0) return restored;
    }
    return randomWords(QUIZ_STUDY_SIZE);
  });

  useEffect(() => {
    saveQuizStudyIds(studyWords.map((word) => word.id));
  }, [studyWords]);

  const rerollStudyWords = useCallback(() => {
    setStudyWords(randomWords(QUIZ_STUDY_SIZE));
  }, []);

  return { studyWords, rerollStudyWords };
}
