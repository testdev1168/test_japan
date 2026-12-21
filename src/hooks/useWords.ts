// 단어 검색, 카테고리·학습 상태 필터와 페이지네이션을 관리하는 훅
import { useCallback, useMemo, useState } from 'react';
import { ALL_WORDS, CATEGORIES } from '@/data';
import type { Category, WordProgress } from '@/types';
import { isWordDue } from '@/utils/srs';

export type StateFilter = 'all' | 'unmemorized' | 'memorized' | 'favorite' | 'due' | 'mistakes';

const PAGE_SIZE = 20;

export function useWords(
  memorizedIds: string[],
  favoriteIds: string[],
  wordProgress: Record<string, WordProgress>,
) {
  const [category, setCategoryState] = useState<Category | 'all'>('all');
  const [state, setStateValue] = useState<StateFilter>('all');
  const [query, setQueryValue] = useState('');
  const [page, setPage] = useState(1);

  const memSet = useMemo(() => new Set(memorizedIds), [memorizedIds]);
  const favSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const words = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return ALL_WORDS.filter((word) => {
      if (category !== 'all' && word.category !== category) return false;
      if (state === 'memorized' && !memSet.has(word.id)) return false;
      if (state === 'unmemorized' && memSet.has(word.id)) return false;
      if (state === 'favorite' && !favSet.has(word.id)) return false;
      if (state === 'due' && !isWordDue(wordProgress[word.id])) return false;
      if (state === 'mistakes' && !wordProgress[word.id]?.incorrectCount) return false;
      if (normalizedQuery) {
        const exampleText = word.examples.map((example) => `${example.japanese} ${example.korean}`).join(' ');
        const haystack = `${word.japanese} ${word.kanaReading} ${word.reading} ${word.meaning} ${word.romaji} ${exampleText}`.toLowerCase();
        if (!haystack.includes(normalizedQuery)) return false;
      }
      return true;
    });
  }, [category, state, query, memSet, favSet, wordProgress]);

  const totalPages = Math.max(1, Math.ceil(words.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const setCategory = useCallback((nextCategory: Category | 'all') => {
    setCategoryState(nextCategory);
    setPage(1);
  }, []);
  const setState = useCallback((nextState: StateFilter) => {
    setStateValue(nextState);
    setPage(1);
  }, []);
  const setQuery = useCallback((nextQuery: string) => {
    setQueryValue(nextQuery);
    setPage(1);
  }, []);
  const goToPage = useCallback((nextPage: number) => {
    setPage(Math.max(1, Math.min(nextPage, totalPages)));
  }, [totalPages]);

  return {
    words,
    categories: ['all', ...CATEGORIES] as Array<Category | 'all'>,
    category,
    setCategory,
    state,
    setState,
    query,
    setQuery,
    totalCount: ALL_WORDS.length,
    filteredCount: words.length,
    page: currentPage,
    totalPages,
    goToPage,
    pageSize: PAGE_SIZE,
  };
}
