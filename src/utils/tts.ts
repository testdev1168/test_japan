// 브라우저 일본어 TTS 재생과 실패 알림 이벤트를 관리하는 모듈

export const SPEECH_ERROR_EVENT = 'jp-vocab:speech-error';
export const SPEECH_ERROR_MESSAGE = '일본어 음성을 재생할 수 없어요. 기기 음성 설정과 브라우저를 확인해 주세요.';

function notifySpeechError(): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(SPEECH_ERROR_EVENT));
}

function failSpeech(): false {
  notifySpeechError();
  return false;
}

export function speakJapanese(text: string, rate = 0.85, onEnd?: () => void): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    return failSpeech();
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ja-JP';
  utterance.rate = Math.max(0.5, Math.min(1.2, rate));
  const voices = window.speechSynthesis.getVoices();
  const japaneseVoice = voices.find((voice) => voice.lang.toLowerCase().startsWith('ja'));
  // 음성 목록이 아직 로드되지 않은 경우는 브라우저 기본 일본어 처리에 맡긴다.
  if (voices.length > 0 && !japaneseVoice) return failSpeech();
  if (japaneseVoice) utterance.voice = japaneseVoice;
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => {
    notifySpeechError();
    onEnd?.();
  };
  try {
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    onEnd?.();
    return failSpeech();
  }
}

export function stopJapanese(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
}
