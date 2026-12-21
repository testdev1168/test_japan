// N5 미니 모의시험 20문항을 구성하는 AI 초안 데이터
import type { MockExam, MockQuestion, N5Section } from '../../types/n5.ts';
import { GRAMMAR_LESSONS } from './grammar.ts';
import { READING_PASSAGES } from './reading.ts';

const VOCABULARY_QUESTIONS: MockQuestion[] = [
  { id: 'mock-vocab-1', section: 'vocabulary', prompt: '「学校」の 뜻은 무엇입니까?', options: ['학교', '회사', '병원'], answer: '학교', explanation: '学校(がっこう)는 학교라는 뜻입니다.' },
  { id: 'mock-vocab-2', section: 'vocabulary', prompt: '「食べる」の 뜻은 무엇입니까?', options: ['먹다', '마시다', '자다'], answer: '먹다', explanation: '食べる(たべる)는 먹다라는 뜻입니다.' },
  { id: 'mock-vocab-3', section: 'vocabulary', prompt: '「高い」の 뜻은 무엇입니까?', options: ['비싸다', '싸다', '작다'], answer: '비싸다', explanation: '高い(たかい)는 가격이 비싸거나 높이가 높다는 뜻입니다.' },
  { id: 'mock-vocab-4', section: 'vocabulary', prompt: '「電車」の 뜻은 무엇입니까?', options: ['전철', '자전거', '자동차'], answer: '전철', explanation: '電車(でんしゃ)는 전철이라는 뜻입니다.' },
  { id: 'mock-vocab-5', section: 'vocabulary', prompt: '「友達」の 뜻은 무엇입니까?', options: ['친구', '가족', '선생님'], answer: '친구', explanation: '友達(ともだち)은 친구라는 뜻입니다.' },
];

function fromGrammar(questionId: string): MockQuestion {
  const question = GRAMMAR_LESSONS.flatMap((lesson) => lesson.questions).find((item) => item.id === questionId);
  if (!question) throw new Error(`문법 문제를 찾을 수 없습니다: ${questionId}`);
  return { ...question, id: `mock-${question.id}`, section: 'grammar' };
}

function fromPassage(passageId: string, questionId: string, section: N5Section): MockQuestion {
  const passage = READING_PASSAGES.find((item) => item.id === passageId);
  const question = passage?.questions.find((item) => item.id === questionId);
  if (!passage || !question) throw new Error(`지문 문제를 찾을 수 없습니다: ${questionId}`);
  return {
    ...question,
    id: `mock-${question.id}`,
    section,
    passageJapanese: passage.japanese,
    audioText: section === 'listening' ? passage.japanese : undefined,
  };
}

export const MOCK_EXAM: MockExam = {
  title: 'N5 미니 모의시험',
  description: '어휘·문법·읽기·듣기 20문항을 15분 동안 푸는 AI 생성 초안입니다.',
  timeLimitSeconds: 15 * 60,
  reviewStatus: 'ai_draft',
  questions: [
    ...VOCABULARY_QUESTIONS,
    ...['g-wa-1', 'g-wo-1', 'g-ni-1', 'g-teiru-1', 'g-tai-1'].map(fromGrammar),
    ...[
      fromPassage('reading-daily', 'r-daily-1', 'reading'),
      fromPassage('reading-daily', 'r-daily-2', 'reading'),
      fromPassage('reading-shopping', 'r-shop-1', 'reading'),
      fromPassage('reading-shopping', 'r-shop-2', 'reading'),
      fromPassage('reading-station', 'r-station-1', 'reading'),
    ],
    ...[
      fromPassage('listening-cafe', 'l-cafe-1', 'listening'),
      fromPassage('listening-cafe', 'l-cafe-2', 'listening'),
      fromPassage('listening-weekend', 'l-weekend-1', 'listening'),
      fromPassage('listening-weekend', 'l-weekend-2', 'listening'),
      fromPassage('listening-time', 'l-time-1', 'listening'),
    ],
  ],
};

export function getMockQuestionById(questionId: string): MockQuestion | undefined {
  return MOCK_EXAM.questions.find((question) => question.id === questionId);
}
