'use client';

import { useState } from 'react';
import { FaVolumeHigh } from 'react-icons/fa6';
import { speak } from '@/lib/speech';
import { useT } from './Locale';
import Word from './Word';

// Malá ukážka hry priamo na úvodnej stránke.
export default function TryIt({ rounds }) {
  const t = useT();
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState([]);
  const { target, choices } = rounds[round];
  const solved = picked.includes(target.id);
  const message = !picked.length
    ? t('home.find', { word: target.sk })
    : t(solved ? 'home.right' : 'home.wrong', { word: target.sk });

  const pick = (word) => {
    setPicked([...picked, word.id]);
    if (word.id === target.id) speak(word.sk);
  };
  const next = () => {
    setRound((round + 1) % rounds.length);
    setPicked([]);
  };

  return (
    <section className="sheet tryit" aria-label={t('mode.najdi')}>
      <div className="tryit-word">
        <Word syllables={target.syllables} size="l" />
        <button type="button" className="icon-button" onClick={() => speak(target.sk)} aria-label={t('game.listen')}><FaVolumeHigh /></button>
      </div>
      <div className="choices">
        {choices.map((word, i) => (
          <button
            key={word.id} type="button" disabled={solved || picked.includes(word.id)} onClick={() => pick(word)}
            className={`choice ${picked.includes(word.id) ? (word.id === target.id ? 'is-right' : 'is-wrong') : ''}`}
            aria-label={t('game.choice', { n: i + 1 })}
          >
            <img src={word.image} alt="" width="280" height="280" />
          </button>
        ))}
      </div>
      <div className="tryit-foot">
        <p aria-live="polite">{message}</p>
        {solved && <button type="button" className="button button-quiet" onClick={next}>{t('home.another')}</button>}
      </div>
    </section>
  );
}
