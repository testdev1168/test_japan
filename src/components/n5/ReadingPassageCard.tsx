// 읽기·듣기 지문과 이해 문제 및 해설을 렌더링하는 컴포넌트
import { useState } from 'react';
import type { ReadingPassage } from '@/types/n5';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { N5QuestionCard } from './N5QuestionCard';
import { PassageAudio } from './PassageAudio';

interface ReadingPassageCardProps {
  passage: ReadingPassage;
  completed: boolean;
  onComplete: (passageId: string) => void;
}

export function ReadingPassageCard({ passage, completed, onComplete }: ReadingPassageCardProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showText, setShowText] = useState(passage.mode === 'reading');
  const [showTranslation, setShowTranslation] = useState(false);
  const correctCount = passage.questions.filter((question) => answers[question.id] === question.answer).length;

  const submit = () => {
    onComplete(passage.id);
    setSubmitted(true);
    setShowText(true);
    setShowTranslation(true);
  };

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-bold text-brand">{passage.title}</h3>
            <Badge tone="accent">{passage.mode === 'reading' ? '읽기' : '듣기'}</Badge>
            {completed && <Badge tone="success">학습함</Badge>}
          </div>
          <p className="mt-1 text-xs text-muted">AI 생성 초안 · 자동 규칙 검사 대상</p>
        </div>
        {passage.mode === 'listening' && (
          <Button type="button" size="sm" variant="outline" onClick={() => setShowText((current) => !current)}>{showText ? '지문 숨기기' : '지문 보기'}</Button>
        )}
      </div>

      {passage.mode === 'listening' && <div className="mt-4"><PassageAudio text={passage.japanese} /></div>}
      {showText && <p className="font-jp mt-4 whitespace-pre-wrap break-words rounded-card bg-background p-4 text-base leading-8 text-ink">{passage.japanese}</p>}
      <div className="mt-3">
        <Button type="button" size="sm" variant="ghost" onClick={() => setShowTranslation((current) => !current)}>{showTranslation ? '번역 숨기기' : '한국어 번역 보기'}</Button>
        {showTranslation && <p className="mt-2 whitespace-pre-wrap rounded-card bg-background p-4 text-sm leading-6 text-muted">{passage.korean}</p>}
      </div>

      <div className="mt-4 space-y-3">
        {passage.questions.map((question) => (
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
      {submitted && <p className="mt-3 text-sm font-bold text-brand">이번 점수: {correctCount}/{passage.questions.length}개</p>}
      <Button
        type="button"
        className="mt-4"
        variant={submitted ? 'outline' : 'accent'}
        disabled={!submitted && passage.questions.some((question) => !answers[question.id])}
        onClick={submitted ? () => { setAnswers({}); setSubmitted(false); setShowText(passage.mode === 'reading'); setShowTranslation(false); } : submit}
      >
        {submitted ? '다시 풀기' : '제출하고 해설 보기'}
      </Button>
    </Card>
  );
}
