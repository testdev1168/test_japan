// 일본어 텍스트의 보통·느린 TTS 재생을 제공하는 공통 버튼
import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { speakJapanese, stopJapanese } from '@/utils/tts';

interface JapaneseAudioButtonsProps {
  text: string;
}

export function JapaneseAudioButtons({ text }: JapaneseAudioButtonsProps) {
  const [playing, setPlaying] = useState<'normal' | 'slow' | null>(null);

  useEffect(() => () => stopJapanese(), []);

  const play = (rate: 'normal' | 'slow') => {
    stopJapanese();
    setPlaying(rate);
    const started = speakJapanese(text, rate === 'slow' ? 0.55 : 0.85, () => setPlaying(null));
    if (!started) setPlaying(null);
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button type="button" size="sm" variant="outline" className="min-h-11" onClick={() => play('normal')} aria-label={`${text} 보통 속도로 듣기`}>
        <Volume2 size={16} strokeWidth={1.8} aria-hidden className="mr-1" />
        {playing === 'normal' ? '재생 중' : '보통 속도'}
      </Button>
      <Button type="button" size="sm" variant="outline" className="min-h-11" onClick={() => play('slow')} aria-label={`${text} 느린 속도로 듣기`}>
        <Volume2 size={16} strokeWidth={1.8} aria-hidden className="mr-1" />
        {playing === 'slow' ? '재생 중' : '천천히'}
      </Button>
    </div>
  );
}
