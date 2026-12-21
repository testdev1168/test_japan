// 문법 항목의 설명·예문·미니 퀴즈를 렌더링하는 컴포넌트
import { useState } from 'react';
import type { GrammarLesson } from '@/types/n5';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { N5QuestionCard } from './N5QuestionCard';

interface GrammarLessonCardProps {
  lesson: GrammarLesson;
  completed: boolean;
  wrongQuestionIds: string[];
  onRecordAnswer: (questionId: string, correct: boolean) => void;
  onComplete: (lessonId: string) => void;
}

export function GrammarLessonCard({ lesson, completed, wrongQuestionIds, onRecordAnswer, onComplete }: GrammarLessonCardProps) {
  const [open, setOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const wrongCount = lesson.questions.filter((question) => wrongQuestionIds.includes(question.id)).length;
  const correctCount = lesson.questions.filter((question) => answers[question.id] === question.answer).length;

  const submit = () => {
    lesson.questions.forEach((question) => onRecordAnswer(question.id, answers[question.id] === question.answer));
    onComplete(lesson.id);
    setSubmitted(true);
  };

  return (
    <Card className="p-4 sm:p-5">
      <button type="button" className="flex w-full items-center justify-between gap-3 text-left" onClick={() => setOpen((current) => !current)} aria-expanded={open}>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-jp text-lg font-bold text-brand">{lesson.pattern}</h3>
            {completed && <Badge tone="success">학습함</Badge>}
            {wrongCount > 0 && <Badge tone="danger">오답 {wrongCount}</Badge>}
          </div>
          <p className="mt-1 text-sm text-muted">{lesson.title} · {lesson.meaning}</p>
        </div>
        <span aria-hidden>{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="mt-4 space-y-4">
          <p className="text-sm leading-6 text-ink">{lesson.explanation}</p>
          <div className="space-y-2 rounded-card bg-background p-3">
            {lesson.examples.map((example) => (
              <div key={example.japanese}>
                <p className="font-jp font-semibold text-ink">{example.japanese}</p>
                <p className="text-sm text-muted">{example.korean}</p>
              </div>
            ))}
            <p className="text-xs text-muted">AI 생성 초안 · 자동 규칙 검사 대상</p>
          </div>
          <div className="space-y-3">
            {lesson.questions.map((question) => (
              <N5QuestionCard
                key={question.id}
                question={question}
                selected={answers[question.id]}
                onSelect={(answer) => setAnswers((current) => ({ ...current, [question.id]: answer }))}
                disabled={submitted}
                showResult={submitted}
              />
            ))}
          </div>
          {submitted && <p className="text-sm font-bold text-brand">이번 점수: {correctCount}/{lesson.questions.length}개</p>}
          <Button
            type="button"
            variant={submitted ? 'outline' : 'accent'}
            disabled={!submitted && lesson.questions.some((question) => !answers[question.id])}
            onClick={submitted ? () => { setAnswers({}); setSubmitted(false); } : submit}
          >
            {submitted ? '다시 풀기' : '채점하고 학습 완료'}
          </Button>
        </div>
      )}
    </Card>
  );
}
