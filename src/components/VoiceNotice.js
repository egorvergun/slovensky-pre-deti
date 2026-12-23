'use client';

import { useSlovakVoice } from '@/lib/speech';
import { useT } from './Locale';

export default function VoiceNotice() {
  const t = useT();
  return useSlovakVoice() === false ? <p className="notice">{t('game.noVoice')}</p> : null;
}
