import { useCallback, useMemo, useState } from 'react';
import { ALL_WORDS, CATEGORIES } from '@/data';
import type { Category } from '@/types';

export type StateFilter = 'all' | 'unmemorized' | 'memorized' | 'favorite';

const PAGE_SIZE = 20;

/** 단어장 필터/검색/페이지네이션 훅 */
export function useWords(memorizedIds: string[], favoriteIds: string[]) {
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [state, setState] = useState<StateFilter>('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const memSet = useMemo(() => new Set(memorizedIds), [memorizedIds]);
  const favSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const words = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_WORDS.filter((w) => {
      if (category !== 'all' && w.category !== category) return false;
      if (state === 'memorized' && !memSet.has(w.id)) return false;
      if (state === 'unmemorized' && memSet.has(w.id)) return false;
      if (state === 'favorite' && !favSet.has(w.id)) return false;
      if (q) {
        const hay = `${w.japanese} ${w.reading} ${w.meaning} ${w.romaji}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, state, query, memSet, favSet]);

  const totalPages = Math.max(1, Math.ceil(words.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const goToPage = useCallback((p: number) => {
    setPage(Math.max(1, Math.min(p, totalPages)));
  }, [totalPages]);

  return {
    words,
    categories: ['all', ...CATEGORIES] as Array<Category | 'all'>,
    category,
    setCategory: (c: Category | 'all') => { setCategory(c); setPage(1); },
    state,
    setState: (s: StateFilter) => { setState(s); setPage(1); },
    query,
    setQuery: (q: string) => { setQuery(q); setPage(1); },
    totalCount: ALL_WORDS.length,
    filteredCount: words.length,
    page: currentPage,
    totalPages,
    goToPage,
    pageSize: PAGE_SIZE,
  };
}
