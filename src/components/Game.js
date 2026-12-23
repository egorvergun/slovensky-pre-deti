'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FaXmark } from 'react-icons/fa6';
import { api } from '@/lib/api';
import { shuffle } from '@/lib/learning';
import { useT } from './Locale';
import GameResult from './GameResult';
import { BuildRound, CardRound, FindRound, SayRound } from './rounds';

const ROUNDS = { karty: CardRound, najdi: FindRound, poskladaj: BuildRound, povedz: SayRound };
const LIMIT = 10;

export default function Game({ mode, topicId, words, choices = words, signedIn, backHref }) {
  const t = useT();
  const [game, setGame] = useState(null);
  const [saveState, setSaveState] = useState('idle');
  const answersRef = useRef([]);

  // Poradie je náhodné, preto vzniká až v prehliadači.
  const start = useCallback(() => {
    const picked = mode === 'karty' ? words : shuffle(words).slice(0, LIMIT);
    setSaveState('idle');
    setGame({ queue: picked, index: 0, total: picked.length, answers: {} });
  }, [mode, words]);
  useEffect(start, [start]);

  const save = async () => {
    if (!signedIn) return;
    setSaveState('saving');
    try {
      await api('POST', '/api/vysledky', { topicId, mode, answers: answersRef.current });
      setSaveState('saved');
    } catch {
      setSaveState('failed');
    }
  };

  if (!game) return <main className="game" aria-busy="true" />;

  const word = game.queue[game.index];
  const done = !word;
  const answered = Object.keys(game.answers).length;

  // Počíta sa prvý pokus. Pomýlené slovo príde na konci ešte raz.
  const next = (correct) => {
    const first = !(word.id in game.answers);
    const answers = first ? { ...game.answers, [word.id]: correct } : game.answers;
    const queue = first && !correct ? [...game.queue, word] : game.queue;
    const index = game.index + 1;
    setGame({ ...game, answers, queue, index });
    if (index >= queue.length) {
      answersRef.current = Object.entries(answers).map(([id, value]) => ({ wordId: Number(id), correct: value }));
      save();
    }
  };
  const back = game.index > 0 ? () => setGame({ ...game, index: game.index - 1 }) : null;
  const Round = ROUNDS[mode];

  return (
    <main id="obsah" className="game">
      <div className="game-bar">
        <Link href={backHref} className="icon-button" aria-label={t('game.close')}><FaXmark /></Link>
        <div className="beads" role="img" aria-label={t('game.progress', { n: Math.min(answered + 1, game.total), total: game.total })}>
          {Array.from({ length: game.total }, (_, i) => {
            const id = game.queue[i].id;
            const state = id in game.answers ? (game.answers[id] ? 'bead-right' : 'bead-wrong') : '';
            return <span key={id} className={`bead ${state} ${!done && game.queue[i] === word ? 'bead-now' : ''}`} />;
          })}
        </div>
      </div>
      {done
        ? <GameResult mode={mode} words={game.queue.slice(0, game.total)} answers={game.answers} saveState={saveState}
            onSave={save} onAgain={start} backHref={backHref} signedIn={signedIn} />
        : <Round key={game.index} word={word} choices={choices} last={game.index === game.queue.length - 1} onNext={next} onBack={back} backHref={backHref} />}
    </main>
  );
}
