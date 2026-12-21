export function speakJapanese(text: string, rate = 0.85, onEnd?: () => void): boolean {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ja-JP';
  utterance.rate = Math.max(0.5, Math.min(1.2, rate));
  const japaneseVoice = window.speechSynthesis.getVoices().find((voice) => voice.lang.toLowerCase().startsWith('ja'));
  if (japaneseVoice) utterance.voice = japaneseVoice;
  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopJapanese(): void {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}
