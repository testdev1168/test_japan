// 긴 지문을 사용자가 선택한 속도로 재생하는 음성 컨트롤
import { useEffect, useState } from 'react';
import { speakJapanese, stopJapanese } from '@/utils/tts';

interface PassageAudioProps {
  text: string;
}

export function PassageAudio({ text }: PassageAudioProps) {
  const [playing, setPlaying] = useState<'normal' | 'slow' | null>(null);
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => () => stopJapanese(), []);

  const play = (rate: 'normal' | 'slow') => {
    stopJapanese();
    setUnsupported(false);
    setPlaying(rate);
    const started = speakJapanese(text, rate === 'slow' ? 0.55 : 0.85, () => setPlaying(null));
    if (!started) {
      setPlaying(null);
      setUnsupported(true);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => play('normal')} className="rounded-button border border-border bg-surface px-3 py-2 text-sm font-semibold text-ink transition hover:border-accent">
          {playing === 'normal' ? '🔊 재생 중' : '🔊 보통 속도'}
        </button>
        <button type="button" onClick={() => play('slow')} className="rounded-button border border-border bg-surface px-3 py-2 text-sm font-semibold text-ink transition hover:border-accent">
          {playing === 'slow' ? '🐢 재생 중' : '🐢 천천히'}
        </button>
      </div>
      {unsupported && <p className="mt-2 text-xs text-danger" role="status">이 브라우저에서는 음성을 재생할 수 없어요.</p>}
    </div>
  );
}
