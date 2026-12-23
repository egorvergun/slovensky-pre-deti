'use client';

import { useEffect, useState } from 'react';

const slovakVoice = () => {
  const voices = window.speechSynthesis?.getVoices().filter((v) => v.lang.replace('_', '-').startsWith('sk')) ?? [];
  return voices.find((voice) => /natural|online|google/i.test(voice.name)) || voices[0];
};

export function speak(text) {
  const voice = typeof window !== 'undefined' && slovakVoice();
  if (!voice) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.85;
  window.speechSynthesis.speak(utterance);
}

// null = ešte nevieme, hlasy sa v prehliadači načítavajú s oneskorením
export function useSlovakVoice() {
  const [available, setAvailable] = useState(null);
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return setAvailable(false);
    const check = () => slovakVoice() && setAvailable(true);
    check();
    synth.addEventListener?.('voiceschanged', check);
    const timer = setTimeout(() => setAvailable(Boolean(slovakVoice())), 1500);
    return () => {
      clearTimeout(timer);
      synth.removeEventListener?.('voiceschanged', check);
    };
  }, []);
  return available;
}
