'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { starsFor } from '@/lib/learning';
import { useT } from './Locale';
import Stars from './Stars';
import WordGrid from './WordGrid';

export default function GameResult({ mode, words, answers, saveState, onSave, onAgain, backHref, signedIn }) {
  const t = useT();
  const heading = useRef(null);
  const missed = words.filter((word) => !answers[word.id]);
  const correct = words.length - missed.length;
  const stars = starsFor(correct, words.length);
  useEffect(() => heading.current?.focus(), []);

  return (
    <div className="result">
      <img src="/maskot.webp" alt="" width="150" height="146" />
      <h1 ref={heading} tabIndex={-1}>{t(`result.${stars}`)}</h1>
      {mode === 'karty'
        ? <p>{t('result.cards', { n: words.length })}</p>
        : <><Stars count={stars} large label={t('result.stars', { n: stars })} /><p>{t('result.score', { n: correct, total: words.length })}</p></>}
      {saveState === 'failed' && (
        <p className="error" role="alert">{t('result.notSaved')} <button type="button" className="link" onClick={onSave}>{t('result.retry')}</button></p>
      )}
      <div className="actions">
        <button type="button" className="button" onClick={onAgain}>{t('result.again')}</button>
        <Link href={backHref} className="button button-quiet">{t(backHref === '/temy' ? 'result.topics' : 'result.topic')}</Link>
      </div>
      {!signedIn && <p className="note">{t('topics.guest')} <Link href="/registracia">{t('nav.signup')}</Link></p>}
      {missed.length > 0 && <section className="missed"><h2>{t('result.missed')}</h2><WordGrid words={missed} /></section>}
    </div>
  );
}
