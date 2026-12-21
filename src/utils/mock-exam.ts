// 모의시험 채점, 섹션별 분석과 남은 시간 표시를 담당하는 순수 함수
import type { MockExamResult, MockQuestion, N5Section } from '../types/n5.ts';

const SECTIONS: N5Section[] = ['vocabulary', 'grammar', 'reading', 'listening'];

export function scoreMockExam(
  questions: MockQuestion[],
  answers: Record<string, string>,
  completedAt = new Date().toISOString(),
  id = `mock-${Date.now()}`,
): MockExamResult {
  const sectionScores = Object.fromEntries(SECTIONS.map((section) => {
    const sectionQuestions = questions.filter((question) => question.section === section);
    return [section, {
      correct: sectionQuestions.filter((question) => answers[question.id] === question.answer).length,
      total: sectionQuestions.length,
    }];
  })) as MockExamResult['sectionScores'];
  const wrongQuestionIds = questions
    .filter((question) => answers[question.id] !== question.answer)
    .map((question) => question.id);

  return {
    id,
    completedAt,
    score: questions.length - wrongQuestionIds.length,
    total: questions.length,
    sectionScores,
    wrongQuestionIds,
  };
}

export function calculateRemainingSeconds(deadline: number, now = Date.now()): number {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

export function formatRemainingSeconds(seconds: number): string {
  const normalized = Math.max(0, seconds);
  const minutes = Math.floor(normalized / 60);
  const remainder = normalized % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}
