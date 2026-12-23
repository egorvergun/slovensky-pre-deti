'use client';

import { speak } from '@/lib/speech';
import Word from './Word';

export default function WordGrid({ words }) {
  return (
    <ul className="word-grid">
      {words.map((word) => (
        <li key={word.id}>
          <button type="button" className="word-card" onClick={() => speak(word.sk)}>
            <img src={word.image} alt="" width="280" height="280" loading="lazy" />
            <Word syllables={word.syllables} as="span" />
            <span className="translation" lang="uk">{word.uk}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
