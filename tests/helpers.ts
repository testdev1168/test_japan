import type { UserProgress, Word } from '../src/types/index.ts';
import { createDefaultProgress } from '../src/utils/storage.ts';

export function makeWord(id: string, overrides: Partial<Word> = {}): Word {
  return {
    id,
    japanese: `単語${id}`,
    kanaReading: `たんご${id}`,
    reading: '단어',
    meaning: `뜻${id}`,
    romaji: `tango${id}`,
    category: '기타',
    emoji: '📘',
    memorized: false,
    partOfSpeech: 'noun',
    examples: [],
    relatedWordIds: [],
    contentStatus: 'basic',
    ...overrides,
  };
}

export function makeProgress(overrides: Partial<UserProgress> = {}): UserProgress {
  return {
    ...createDefaultProgress(),
    settings: { ...createDefaultProgress().settings, onboarded: true },
    ...overrides,
  };
}
