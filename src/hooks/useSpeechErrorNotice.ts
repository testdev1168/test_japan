// TTS 실패 이벤트를 공통 알림 상태로 바꾸는 훅
import { useCallback, useEffect, useState } from 'react';
import { SPEECH_ERROR_EVENT } from '@/utils/tts';

export function useSpeechErrorNotice() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const showNotice = () => setOpen(true);
    window.addEventListener(SPEECH_ERROR_EVENT, showNotice);
    return () => window.removeEventListener(SPEECH_ERROR_EVENT, showNotice);
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => setOpen(false), 5000);
    return () => window.clearTimeout(timer);
  }, [open]);

  const dismiss = useCallback(() => setOpen(false), []);
  return { open, dismiss };
}
