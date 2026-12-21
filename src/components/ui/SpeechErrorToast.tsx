// 일본어 음성 재생 실패를 알리는 공통 토스트
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { SPEECH_ERROR_MESSAGE } from '@/utils/tts';

interface SpeechErrorToastProps {
  open: boolean;
  onDismiss: () => void;
}

export function SpeechErrorToast({ open, onDismiss }: SpeechErrorToastProps) {
  if (!open) return null;

  return (
    <Card
      role="alert"
      className="fixed inset-x-4 bottom-[calc(6rem_+_env(safe-area-inset-bottom,0px))] z-50 mx-auto max-w-md p-4 lg:bottom-6"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm leading-6 text-ink">{SPEECH_ERROR_MESSAGE}</p>
        <Button type="button" size="sm" variant="ghost" onClick={onDismiss} className="min-h-11 shrink-0">닫기</Button>
      </div>
    </Card>
  );
}
