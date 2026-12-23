'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FaDeleteLeft, FaMicrophone, FaVolumeHigh } from 'react-icons/fa6';
import { saidCorrectly, shuffle } from '@/lib/learning';
import { speak } from '@/lib/speech';
import { useT } from './Locale';
import VoiceNotice from './VoiceNotice';
import Word from './Word';

const Listen = ({ word }) => {
  const t = useT();
  return <button type="button" className="icon-button" onClick={() => speak(word.sk)} aria-label={t('game.listen')}><FaVolumeHigh /></button>;
};

const Picture = ({ word }) => <img className="game-picture" src={word.image} alt={word.uk} width="560" height="560" />;

// Spodný pás s vyhodnotením. Tlačidlo dostane fokus, takže stačí Enter.
function Verdict({ correct, word, onNext }) {
  const t = useT();
  const button = useRef(null);
  useEffect(() => button.current?.focus(), []);
  return (
    <div className={`verdict ${correct ? 'verdict-right' : 'verdict-wrong'}`}>
      <p role="status">{correct ? t('game.correct') : t('game.wrong', { word: word.sk })}</p>
      <button ref={button} type="button" className="button" onClick={() => onNext(correct)}>{t('game.next')}</button>
    </div>
  );
}

function useKeys(handler) {
  const latest = useRef(handler);
  latest.current = handler;
  useEffect(() => {
    const listener = (event) => {
      if (!event.ctrlKey && !event.metaKey && !event.altKey) latest.current(event);
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);
}

export function CardRound({ word, last, onNext, onBack }) {
  const t = useT();
  useEffect(() => speak(word.sk), [word]);
  return (
    <div className="round">
      <VoiceNotice />
      <Picture word={word} />
      <div className="round-word"><Word syllables={word.syllables} size="l" /><Listen word={word} /></div>
      <p className="translation" lang="uk">{word.uk}</p>
      <div className="actions">
        <button type="button" className="button button-quiet" onClick={onBack} disabled={!onBack}>{t('game.back')}</button>
        <button type="button" className="button" autoFocus onClick={() => onNext(true)}>{t(last ? 'game.finish' : 'game.next')}</button>
      </div>
    </div>
  );
}

export function FindRound({ word, choices, onNext }) {
  const t = useT();
  const [picked, setPicked] = useState(null);
  const options = useMemo(
    () => shuffle([word, ...shuffle(choices.filter((other) => other.id !== word.id && other.sk !== word.sk)).slice(0, 3)]),
    [word, choices]
  );
  useEffect(() => speak(word.sk), [word]);
  useKeys((event) => {
    const option = options[Number(event.key) - 1];
    if (!picked && option) setPicked(option);
  });

  return (
    <div className="round">
      <h1 className="round-task">{t('game.find')}</h1>
      <div className="round-word"><Word syllables={word.syllables} size="l" /><Listen word={word} /></div>
      <div className="choices choices-game">
        {options.map((option, i) => {
          const state = picked && (option.id === word.id ? 'is-right' : option === picked ? 'is-wrong' : 'is-faded');
          return (
            <button key={option.id} type="button" className={`choice ${state || ''}`} disabled={Boolean(picked)}
              onClick={() => setPicked(option)} aria-label={t('game.choice', { n: i + 1 })}>
              <img src={option.image} alt="" width="280" height="280" />
            </button>
          );
        })}
      </div>
      {picked && <Verdict correct={picked.id === word.id} word={word} onNext={onNext} />}
    </div>
  );
}

export function BuildRound({ word, onNext }) {
  const t = useT();
  const target = useMemo(() => [...word.sk.normalize('NFC').toLowerCase()], [word]);
  const letters = target.filter((letter) => letter !== ' ');
  const tiles = useMemo(() => {
    const source = target.filter((letter) => letter !== ' ').map((letter, id) => ({ id, letter }));
    let mixed = shuffle(source);
    for (let i = 0; i < 10 && mixed.map((tile) => tile.letter).join('') === source.map((tile) => tile.letter).join(''); i++) {
      mixed = shuffle(source);
    }
    return mixed;
  }, [target]);
  const [placed, setPlaced] = useState([]);
  const full = placed.length === letters.length;
  const correct = full && placed.every((tile, i) => tile.letter === letters[i]);

  const place = (tile) => !full && setPlaced((now) => (now.includes(tile) ? now : [...now, tile]));
  const undo = () => !full && setPlaced((now) => now.slice(0, -1));
  useEffect(() => { if (full) speak(word.sk); }, [full, word]);
  useKeys((event) => {
    if (event.key === 'Backspace') return undo();
    const key = event.key.toLowerCase();
    const free = tiles.filter((tile) => !placed.includes(tile));
    // Písmeno s dĺžňom alebo mäkčeňom sa dá napísať aj bez neho.
    const plain = (letter) => letter.normalize('NFD').replace(/\p{M}/gu, '');
    const expected = letters[placed.length];
    const wanted = expected && plain(expected) === key ? expected : key;
    const tile = [wanted, key].map((letter) => free.find((item) => item.letter === letter)).find(Boolean)
      || free.find((item) => plain(item.letter) === key);
    if (tile) place(tile);
  });

  let slot = 0;
  return (
    <div className="round">
      <h1 className="round-task">{t('game.build')}</h1>
      <Picture word={word} />
      <div className="slots" lang="sk" aria-live="polite" aria-label={placed.map((tile) => tile.letter).join(' ')}>
        {target.map((letter, i) => {
          if (letter === ' ') return <span key={i} className="slot-space" />;
          const index = slot++;
          const tile = placed[index];
          const state = full ? (tile.letter === letters[index] ? 'slot-right' : 'slot-wrong') : '';
          return <span key={i} className={`slot ${tile ? 'slot-full' : ''} ${state}`}>{tile?.letter}</span>;
        })}
      </div>
      {full ? <Verdict correct={correct} word={word} onNext={onNext} /> : (
        <>
          <div className="tiles" lang="sk">
            {tiles.map((tile) => (
              <button key={tile.id} type="button" className="tile" disabled={placed.includes(tile)} onClick={() => place(tile)}>{tile.letter}</button>
            ))}
          </div>
          <div className="actions">
            <Listen word={word} />
            <button type="button" className="button button-quiet" onClick={undo} disabled={!placed.length}><FaDeleteLeft aria-hidden="true" /> {t('game.undo')}</button>
          </div>
        </>
      )}
    </div>
  );
}

export function SayRound({ word, onNext, backHref }) {
  const t = useT();
  const recognition = useRef(null);
  const [state, setState] = useState('ready');
  const [message, setMessage] = useState('');
  const supported = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
  useEffect(() => () => recognition.current?.abort(), []);

  if (!supported) {
    return (
      <div className="round">
        <p className="notice">{t('game.noSpeech')}</p>
        <Link href={backHref} className="button">{t('game.otherGame')}</Link>
      </div>
    );
  }

  const listen = () => {
    window.speechSynthesis?.cancel();
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const current = new Recognition();
    recognition.current = current;
    current.lang = 'sk-SK';
    current.maxAlternatives = 5;
    let answered = false;
    // Bez internetu niektoré prehliadače neodpovedia vôbec.
    const giveUp = setTimeout(() => {
      if (answered) return;
      answered = true;
      current.abort();
      setMessage(t('game.micError'));
      setState('ready');
    }, 12000);
    current.onresult = (event) => {
      if (answered) return;
      answered = true;
      const heard = Array.from(event.results[0], (alternative) => alternative.transcript);
      if (heard.some((text) => saidCorrectly(word.sk, text))) setState('right');
      else {
        setMessage(t('game.heard', { text: heard[0] }));
        setState('ready');
      }
    };
    current.onerror = (event) => {
      answered = true;
      if (event.error === 'aborted') return;
      const denied = event.error === 'not-allowed' || event.error === 'service-not-allowed';
      setMessage(t(denied ? 'game.micDenied' : event.error === 'no-speech' ? 'game.silence' : 'game.micError'));
      setState('ready');
    };
    current.onend = () => {
      clearTimeout(giveUp);
      if (answered) return;
      answered = true;
      setMessage(t('game.silence'));
      setState('ready');
    };
    setMessage('');
    setState('listening');
    current.start();
  };

  const finished = state === 'right' || state === 'skipped';
  return (
    <div className="round">
      <h1 className="round-task">{t('game.say')}</h1>
      <Picture word={word} />
      <div className="round-word"><Word syllables={word.syllables} size="l" /><Listen word={word} /></div>
      {finished ? <Verdict correct={state === 'right'} word={word} onNext={onNext} /> : (
        <>
          <button type="button" className={`mic ${state === 'listening' ? 'mic-on' : ''}`} onClick={listen} disabled={state === 'listening'}>
            <FaMicrophone aria-hidden="true" /> {t(state === 'listening' ? 'game.listening' : 'game.speak')}
          </button>
          <p className="round-message" role="status">{message}</p>
          <button type="button" className="link" onClick={() => setState('skipped')}>{t('game.skip')}</button>
        </>
      )}
    </div>
  );
}
