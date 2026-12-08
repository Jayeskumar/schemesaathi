import type { Locale } from '../data/text';

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function hasTamilVoice(): boolean {
  if (!canSpeak()) return false;
  return window.speechSynthesis.getVoices().some((voice) => voice.lang.toLowerCase().startsWith('ta'));
}

export function speak(text: string, locale: Locale): 'spoken' | 'missing-tamil' | 'unsupported' {
  if (!canSpeak()) return 'unsupported';
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const wanted = locale === 'ta' ? 'ta' : 'en';
  utterance.lang = locale === 'ta' ? 'ta-IN' : 'en-IN';
  const voice = window.speechSynthesis.getVoices().find((item) => item.lang.toLowerCase().startsWith(wanted));
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
  if (locale === 'ta' && !voice) return 'missing-tamil';
  return 'spoken';
}

export function stopSpeaking(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
}
