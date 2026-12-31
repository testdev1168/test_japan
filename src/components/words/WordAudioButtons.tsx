import { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { Word } from '@/types';
import { speakJapanese, stopJapanese } from '@/utils/tts';

interface WordAudioButtonsProps {
  word: Word;
  compact?: boolean;
}

export function WordAudioButtons({ word, compact = false }: WordAudioButtonsProps) {
  const [playing, setPlaying] = useState<'normal' | 'slow' | null>(null);
  const [unsupported, setUnsupported] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => () => {
    stopJapanese();
    audioRef.current?.pause();
  }, []);

  const play = (rate: 'normal' | 'slow') => {
    const speed = rate === 'slow' ? 0.55 : 0.9;
    setPlaying(rate);
    setUnsupported(false);
    if (word.audioUrl) {
      audioRef.current?.pause();
      const audio = new Audio(word.audioUrl);
      audioRef.current = audio;
      audio.playbackRate = speed;
      audio.onended = () => setPlaying(null);
      audio.onerror = () => {
        setPlaying(null);
        setUnsupported(true);
      };
      void audio.play().catch(() => {
        setPlaying(null);
        setUnsupported(true);
      });
      return;
    }
    const started = speakJapanese(word.kanaReading || word.japanese, speed, () => setPlaying(null));
    if (!started) setPlaying(null);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => play('normal')}
          className={`rounded-button border border-border bg-surface font-semibold text-ink transition hover:border-accent hover:text-accent ${compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'}`}
          aria-label={`${word.japanese} 보통 속도로 듣기`}
        >
          <Volume2 size={14} strokeWidth={1.8} aria-hidden className="mr-1 inline" />{playing === 'normal' ? '재생 중' : '보통 속도'}
        </button>
        <button
          type="button"
          onClick={() => play('slow')}
          className={`rounded-button border border-border bg-surface font-semibold text-ink transition hover:border-accent hover:text-accent ${compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'}`}
          aria-label={`${word.japanese} 느린 속도로 듣기`}
        >
          <Volume2 size={14} strokeWidth={1.8} aria-hidden className="mr-1 inline" />{playing === 'slow' ? '재생 중' : '천천히'}
        </button>
      </div>
      {unsupported && word.audioUrl && <p className="mt-2 text-xs text-danger" role="status">오디오 파일을 재생할 수 없어요. 잠시 후 다시 시도해 주세요.</p>}
      {!word.audioUrl && <p className="mt-2 text-xs text-muted">기기에서 제공하는 일본어 음성으로 재생돼요.</p>}
    </div>
  );
}
