import { useEffect, useState, type ReactNode } from 'react';
import type { LearningGoal, LearningLevel, UserSettings } from '@/types';
import { DAILY_MINUTE_OPTIONS, GOAL_OPTIONS, LEVEL_OPTIONS } from '@/data/curriculum';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

interface OnboardingProps {
  settings: UserSettings;
  onSave: (settings: UserSettings) => void;
  onCancel?: () => void;
  mode?: 'onboarding' | 'settings';
  backupSection?: ReactNode;
}

interface ChoiceProps {
  selected: boolean;
  onClick: () => void;
  icon?: string;
  title: string;
  description: string;
}

function Choice({ selected, onClick, icon, title, description }: ChoiceProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`rounded-card border-2 p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        selected ? 'border-accent bg-accent/10' : 'border-border bg-surface hover:border-accent/50'
      }`}
    >
      <span className="flex items-center gap-2 font-bold text-ink">
        {icon && <span aria-hidden>{icon}</span>}
        {title}
      </span>
      <span className="mt-1 block text-sm leading-5 text-muted">{description}</span>
    </button>
  );
}

const STEP_CONTENT = [
  { title: '어떤 일본어를 배우고 싶나요?', description: '목표에 맞는 단어와 레슨 순서를 추천해드려요.' },
  { title: '현재 수준을 알려주세요', description: '새 단어 수와 복습 난이도를 맞추는 데 사용해요.' },
  { title: '하루에 얼마나 공부할 수 있나요?', description: '시간에 맞춰 새 단어와 복습 문제 수를 정해요.' },
];

export function Onboarding({ settings, onSave, onCancel, mode = 'onboarding', backupSection }: OnboardingProps) {
  const [draft, setDraft] = useState<UserSettings>({ ...settings, onboarded: true });
  const [step, setStep] = useState(0);
  const isSettings = mode === 'settings';

  useEffect(() => {
    setDraft({ ...settings, onboarded: true });
  }, [settings]);

  const goalSection = (
    <section>
      <h2 className="mb-3 text-lg font-bold">학습 목표</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {GOAL_OPTIONS.map((option) => (
          <Choice
            key={option.value}
            selected={draft.goal === option.value}
            onClick={() => setDraft((current) => ({ ...current, goal: option.value as LearningGoal }))}
            icon={option.icon}
            title={option.label}
            description={option.description}
          />
        ))}
      </div>
    </section>
  );

  const levelSection = (
    <section>
      <h2 className="mb-3 text-lg font-bold">현재 수준</h2>
      <div className="grid gap-3">
        {LEVEL_OPTIONS.map((option) => (
          <Choice
            key={option.value}
            selected={draft.level === option.value}
            onClick={() => setDraft((current) => ({ ...current, level: option.value as LearningLevel }))}
            title={option.label}
            description={option.description}
          />
        ))}
      </div>
    </section>
  );

  const minutesSection = (
    <section>
      <h2 className="mb-3 text-lg font-bold">하루 학습 시간</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {DAILY_MINUTE_OPTIONS.map((minutes) => (
          <button
            key={minutes}
            type="button"
            onClick={() => setDraft((current) => ({ ...current, dailyMinutes: minutes }))}
            aria-pressed={draft.dailyMinutes === minutes}
            className={`rounded-card border-2 px-3 py-4 text-center transition ${
              draft.dailyMinutes === minutes ? 'border-accent bg-accent/10 text-accent' : 'border-border text-ink'
            }`}
          >
            <span className="block text-2xl font-bold">{minutes}</span>
            <span className="text-xs font-semibold">분</span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">하루 {draft.dailyMinutes}문제 기준으로 새 단어와 복습을 배분해요.</p>
    </section>
  );

  const save = () => onSave({ ...draft, onboarded: true });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-brand/20 p-4 backdrop-blur-sm">
      <Card className="max-h-[92vh] w-full max-w-2xl overflow-y-auto p-5 sm:p-8" role="dialog" aria-modal="true" aria-label="학습 설정">
        <div className="mb-6">
          <p className="text-sm font-bold text-accent">JP VOCAB</p>
          <h1 className="mt-1 text-2xl font-bold text-brand">
            {isSettings ? '학습 설정' : STEP_CONTENT[step].title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            {isSettings ? '목표와 학습량을 언제든 변경할 수 있어요.' : STEP_CONTENT[step].description}
          </p>
        </div>

        {isSettings ? (
          <div className="space-y-7">{goalSection}{levelSection}{minutesSection}{backupSection}</div>
        ) : (
          <>
            <div className="mb-6 flex gap-2" aria-label={`${step + 1} / 3 단계`}>
              {STEP_CONTENT.map((content, index) => (
                <span key={content.title} className={`h-1.5 flex-1 rounded-badge ${index <= step ? 'bg-accent' : 'bg-border'}`} />
              ))}
            </div>
            {step === 0 && goalSection}
            {step === 1 && levelSection}
            {step === 2 && minutesSection}
          </>
        )}

        <div className="mt-8 flex items-center justify-between gap-3">
          <div>
            {!isSettings && step > 0 && <Button type="button" variant="ghost" onClick={() => setStep((current) => current - 1)}>이전</Button>}
            {isSettings && onCancel && <Button type="button" variant="ghost" onClick={onCancel}>취소</Button>}
          </div>
          {isSettings ? (
            <Button type="button" onClick={save}>설정 저장</Button>
          ) : step < 2 ? (
            <Button type="button" onClick={() => setStep((current) => current + 1)}>다음</Button>
          ) : (
            <Button type="button" onClick={save}>학습 시작하기</Button>
          )}
        </div>
      </Card>
    </div>
  );
}
