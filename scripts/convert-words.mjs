import { readFile, writeFile } from 'node:fs/promises';

const categories = [
  '인사·표현',
  '숫자·수량',
  '날짜·시간',
  '가족',
  '동사',
  '형용사',
  '일상·사물',
  '음식',
  '동물',
  '장소·여행',
  '기타',
];

const quote = (value) => `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const slugify = (value) => `w-${value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
const ID_OVERRIDES = new Map([
  ['午前', 'w-gogen'],
  ['映画館', 'w-eikan'],
  ['店員', 'w-tenin'],
]);

const source = await readFile(new URL('../words.txt', import.meta.url), 'utf8');
const words = source
  .split(/\r?\n/)
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'))
  .map((line, index) => {
    const fields = line.split('|').map((field) => field.trim());
    if (fields.length !== 7) throw new Error(`Invalid word row ${index + 1}: ${line}`);
    const [japanese, reading, meaning, romaji, category, emoji, memorized] = fields;
    if (!categories.includes(category)) throw new Error(`Unknown category: ${category}`);
    const id = ID_OVERRIDES.get(japanese) ?? slugify(romaji);
    return { id, japanese, reading, meaning, romaji, category, emoji, memorized: memorized === '외움' };
  });

const ids = new Set();
for (const word of words) {
  if (ids.has(word.id)) throw new Error(`Duplicate word id: ${word.id}`);
  ids.add(word.id);
}

const lines = [
  "import type { Category, Word, WordSeed } from '../types/index.ts';",
  "import { enrichWords } from './word-meta.ts';",
  '',
  'export const QUIZ_STUDY_SIZE = 30;',
  '',
  'export const CATEGORIES: Category[] = [',
  ...categories.map((category) => `  ${quote(category)},`),
  '];',
  '',
  'const BASE_WORDS: WordSeed[] = [',
  ...words.map((word) => `  { id: ${quote(word.id)}, japanese: ${quote(word.japanese)}, reading: ${quote(word.reading)}, meaning: ${quote(word.meaning)}, romaji: ${quote(word.romaji)}, category: ${quote(word.category)}, emoji: ${quote(word.emoji)}, memorized: ${word.memorized} },`),
  '];',
  '',
  'export const ALL_WORDS: Word[] = enrichWords(BASE_WORDS);',
  '',
  'export function getWordById(id: string): Word | undefined {',
  '  return ALL_WORDS.find((word) => word.id === id);',
  '}',
  '',
  'export function randomWords(count: number): Word[] {',
  '  const shuffled = [...ALL_WORDS];',
  '  for (let index = shuffled.length - 1; index > 0; index -= 1) {',
  '    const target = Math.floor(Math.random() * (index + 1));',
  '    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];',
  '  }',
  '  return shuffled.slice(0, Math.min(count, shuffled.length));',
  '}',
  '',
  'export function wordsByCategory(category: Category): Word[] {',
  '  return ALL_WORDS.filter((word) => word.category === category);',
  '}',
  '',
  'export function categoryStats(): Array<{ total: number }> {',
  '  return CATEGORIES.map((category) => ({ total: wordsByCategory(category).length }));',
  '}',
  '',
];

await writeFile(new URL('../src/data/index.ts', import.meta.url), lines.join('\n'));
console.log(`Generated ${words.length} words.`);
