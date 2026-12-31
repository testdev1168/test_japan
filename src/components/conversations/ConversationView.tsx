// 회화 학습 — 짧은 대화를 듣고 해석과 이해 문제로 확인하는 화면
import { useState } from 'react';
import type { Conversation } from '@/data/conversations';
import { CONVERSATIONS } from '@/data/conversations';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { JapaneseAudioButtons } from '@/components/ui/JapaneseAudioButtons';

function ConversationDetail({ conversation }: { conversation: Conversation }) {
  const [showKorean, setShowKorean] = useState(true);
  const [selected, setSelected] = useState<Record<string, string>>({});

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-ink">{conversation.title}</h2>
            <p className="mt-1 text-sm text-muted">{conversation.situation}</p>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={() => setShowKorean((value) => !value)}>
            {showKorean ? '한국어 숨기기' : '한국어 보기'}
          </Button>
        </div>
        <div className="mt-4 space-y-3">
          {conversation.lines.map((line, index) => (
            <div key={`${conversation.id}-line-${index}`} className="rounded-card border border-border bg-background p-3">
              <div className="flex items-start gap-3">
                <Badge tone={line.speaker === 'A' ? 'accent' : 'muted'}>{line.speaker}</Badge>
                <div className="min-w-0 flex-1">
                  <p className="break-keep font-jp text-base font-bold text-ink">{line.japanese}</p>
                  {showKorean && <p className="mt-1 text-sm text-muted">{line.korean}</p>}
                  <div className="mt-2">
                    <JapaneseAudioButtons text={line.japanese} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="space-y-3 p-5">
        <h3 className="text-sm font-bold text-ink">내용 확인</h3>
        {conversation.questions.map((question) => {
          const picked = selected[question.id];
          return (
            <div key={question.id} className="rounded-card border border-border bg-background p-3">
              <p className="text-sm font-semibold text-ink">{question.prompt}</p>
              <div className="mt-2 grid gap-2">
                {question.options.map((option) => {
                  const isAnswer = picked !== undefined && option === question.answer;
                  const isWrong = picked === option && option !== question.answer;
                  return (
                    <Button
                      key={option}
                      type="button"
                      size="sm"
                      variant={isAnswer ? 'accent' : 'outline'}
                      className={isWrong ? 'border-danger text-danger' : ''}
                      disabled={picked !== undefined}
                      onClick={() => setSelected((current) => ({ ...current, [question.id]: option }))}
                    >
                      {option}
                    </Button>
                  );
                })}
              </div>
              {picked !== undefined && (
                <p className="mt-2 text-xs text-muted">
                  {picked === question.answer ? '정답입니다. ' : `정답: ${question.answer}. `}
                  {question.explanation}
                </p>
              )}
            </div>
          );
        })}
      </Card>
    </div>
  );
}

export function ConversationView() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = CONVERSATIONS.find((conversation) => conversation.id === activeId) ?? null;

  if (active) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Button type="button" size="sm" variant="ghost" onClick={() => setActiveId(null)}>← 회화 목록</Button>
        <ConversationDetail key={active.id} conversation={active} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <header>
        <h2 className="text-xl font-extrabold text-brand">회화</h2>
        <p className="mt-1 text-sm text-muted">자주 쓰는 상황의 짧은 대화를 듣고 한국어 해석과 내용 확인 문제로 익혀요.</p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2">
        {CONVERSATIONS.map((conversation) => (
          <Card key={conversation.id} className="flex flex-col justify-between gap-3 p-5">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-ink">{conversation.title}</h3>
                <Badge tone="muted">{conversation.lines.length}문장</Badge>
              </div>
              <p className="mt-2 text-sm text-muted">{conversation.situation}</p>
            </div>
            <Button type="button" size="sm" onClick={() => setActiveId(conversation.id)}>열기</Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
