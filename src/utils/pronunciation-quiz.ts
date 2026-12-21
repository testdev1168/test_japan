// 발음 규칙 예시로 읽기 객관식 문제를 만드는 순수 함수
import type { PronunciationQuizQuestion } from '../types/index.ts';
import { PRONUNCIATION_RULES } from '../data/pronunciation-rules.ts';
import { shuffle } from './practice.ts';

export function createPronunciationQuiz(random: () => number = Math.random): PronunciationQuizQuestion[] {
  const examples = PRONUNCIATION_RULES.flatMap((rule) => rule.examples.map((example) => ({ rule, example })));
  return shuffle(examples, random).map(({ rule, example }) => {
    const distractors = shuffle(
      examples.filter((candidate) => candidate.example.sound !== example.sound),
      random,
    ).slice(0, 3).map((candidate) => candidate.example.sound);
    return {
      id: `${rule.id}-${example.japanese}`,
      ruleId: rule.id,
      ruleTitle: rule.title,
      summary: rule.summary,
      japanese: example.japanese,
      meaning: example.meaning,
      answer: example.sound,
      options: shuffle([example.sound, ...distractors], random),
    };
  });
}
