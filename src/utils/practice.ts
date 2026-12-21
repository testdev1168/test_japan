import type {
  PracticeMode,
  PracticeQuestion,
  QuestionKind,
  Word,
  WordExample,
} from '../types/index.ts';

export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

export function normalizeKana(value: string): string {
  return value
    .trim()
    .replace(/[\u30a1-\u30f6]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60))
    .replace(/[\s・,。、！？!?,.]/g, '');
}

export function normalizeRomaji(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/ō/g, 'ou')
    .replace(/ū/g, 'uu')
    .replace(/ā/g, 'aa')
    .replace(/ī/g, 'ii')
    .replace(/ē/g, 'ei')
    .replace(/[^a-z]/g, '')
    .replace(/shi/g, 'si')
    .replace(/chi/g, 'ti')
    .replace(/tsu/g, 'tu')
    .replace(/ji/g, 'zi')
    .replace(/fu/g, 'hu')
    .replace(/wo/g, 'o')
    .replace(/nn/g, 'n');
}

export function getAcceptedAnswers(word: Word): string[] {
  const romajiAnswers = word.romaji.split('/').map((answer) => answer.trim());
  const kanaAnswers = word.kanaReading.split('／').map((answer) => answer.trim());
  const japaneseAnswer = /^[\u3040-\u309f\u30a0-\u30ffー・\s]+$/.test(word.japanese)
    ? [word.japanese]
    : [];
  return [...new Set([...romajiAnswers, ...kanaAnswers, ...japaneseAnswer])];
}

export function isAcceptedAnswer(input: string, word: Word): boolean {
  if (!input.trim()) return false;
  return getAcceptedAnswers(word).some((answer) =>
    normalizeKana(input) === normalizeKana(answer) ||
    (!!normalizeRomaji(input) && normalizeRomaji(input) === normalizeRomaji(answer)),
  );
}

function buildOptions(correct: string, pool: Word[], getValue: (word: Word) => string): string[] {
  const values = [correct];
  for (const word of pool) {
    const value = getValue(word);
    if (value !== correct && !values.includes(value)) values.push(value);
    if (values.length === 4) break;
  }
  return shuffle(values);
}

function getClozeExample(word: Word): WordExample | undefined {
  for (const example of word.examples) {
    const candidates = [word.japanese, ...word.kanaReading.split('／')];
    const candidate = candidates.find((value) => value && example.japanese.includes(value));
    if (candidate) {
      return { ...example, clozeJapanese: example.japanese.replace(candidate, '____') };
    }
  }
  return undefined;
}

function explanationFor(word: Word): string {
  return `${word.japanese} · ${word.kanaReading} · ${word.meaning}`;
}

export function createQuestion(
  word: Word,
  kind: QuestionKind,
  pool: Word[],
  id: string,
): PracticeQuestion {
  const sameCategory = shuffle(pool.filter((candidate) => candidate.category === word.category));
  const orderedPool = [
    ...sameCategory,
    ...shuffle(pool.filter((candidate) => candidate.category !== word.category)),
  ];
  const base = {
    id,
    wordId: word.id,
    kind,
    acceptedAnswers: getAcceptedAnswers(word),
    explanation: explanationFor(word),
  };

  if (kind === 'reverse') {
    return {
      ...base,
      prompt: word.meaning,
      instruction: '뜻에 맞는 일본어 단어를 고르세요.',
      options: buildOptions(word.japanese, orderedPool, (candidate) => candidate.japanese),
      answer: word.japanese,
    };
  }
  if (kind === 'listening') {
    return {
      ...base,
      prompt: '',
      instruction: '발음을 듣고 뜻을 고르세요.',
      options: buildOptions(word.meaning, orderedPool, (candidate) => candidate.meaning),
      answer: word.meaning,
    };
  }
  if (kind === 'typing') {
    return {
      ...base,
      prompt: word.japanese,
      instruction: '가나 읽기 또는 로마자를 입력하세요.',
      options: [],
      answer: word.kanaReading,
    };
  }
  if (kind === 'cloze') {
    const example = getClozeExample(word);
    if (example) {
      return {
        ...base,
        kind: 'cloze',
        prompt: example.clozeJapanese ?? example.japanese,
        instruction: '빈칸에 들어갈 단어를 고르세요.',
        options: buildOptions(word.japanese, orderedPool, (candidate) => candidate.japanese),
        answer: word.japanese,
        example,
      };
    }
  }

  return {
    ...base,
    kind: 'multiple-choice',
    prompt: word.japanese,
    instruction: '단어의 뜻을 고르세요.',
    options: buildOptions(word.meaning, orderedPool, (candidate) => candidate.meaning),
    answer: word.meaning,
  };
}

export function createPracticeQuestions(
  mode: PracticeMode,
  words: Word[],
  pool: Word[],
): PracticeQuestion[] {
  if (mode === 'study') return [];
  const rotatingKinds: QuestionKind[] = ['multiple-choice', 'reverse', 'listening', 'typing', 'cloze'];
  const source = mode === 'cloze' ? words.filter((word) => !!getClozeExample(word)) : words;

  return source.map((word, index) => {
    let kind: QuestionKind;
    if (mode === 'daily' || mode === 'weekly') kind = rotatingKinds[index % rotatingKinds.length];
    else if (mode === 'mistakes') kind = (['multiple-choice', 'reverse', 'listening'] as QuestionKind[])[index % 3];
    else kind = mode;
    return createQuestion(word, kind, pool, `${mode}-${word.id}-${index}`);
  });
}

export function getQuestionKindLabel(kind: QuestionKind): string {
  const labels: Record<QuestionKind, string> = {
    'multiple-choice': '단어 퀴즈',
    reverse: '뜻 → 일본어',
    listening: '듣기',
    typing: '읽기 입력',
    cloze: '예문 빈칸',
  };
  return labels[kind];
}
