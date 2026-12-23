'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { FaImage, FaTrashCan } from 'react-icons/fa6';
import { api } from '@/lib/api';
import { useT } from './Locale';

const COLORS = ['green', 'blue', 'red', 'orange', 'purple', 'teal', 'slate'];
const SIDE = 640;

// Fotka z mobilu má aj 5 MB. Zmenší sa ešte pred odoslaním.
async function shrink(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIDE;
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, SIDE, SIDE);
  const [width, height] = [bitmap.width * scale, bitmap.height * scale];
  context.drawImage(bitmap, (SIDE - width) / 2, (SIDE - height) / 2, width, height);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
}

export default function TopicForm({ topic }) {
  const t = useT();
  const router = useRouter();
  const nextKey = useRef(1000000000);
  const blank = () => ({ key: nextKey.current++, sk: '', uk: '', syllables: '', preview: '', file: null });
  const [words, setWords] = useState(() =>
    topic
      ? topic.words.map((word) => ({ ...word, key: word.id, preview: word.image, file: null, syllables: word.syllables.includes('-') ? word.syllables : '' }))
      : Array.from({ length: 4 }, blank)
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (key, values) => setWords((now) => now.map((word) => (word.key === key ? { ...word, ...values } : word)));
  const choose = async (key, file) => {
    if (!file) return;
    try {
      const small = await shrink(file);
      change(key, { file: small, preview: URL.createObjectURL(small) });
      setError('');
    } catch {
      setError('err.imageType');
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (words.some((word) => !word.preview)) return setError('err.wordFields');
    const values = new FormData(event.currentTarget);
    const form = new FormData();
    form.append('topic', JSON.stringify({
      sk: values.get('title-sk'), uk: values.get('title-uk'), color: values.get('color'),
      words: words.map(({ id, sk, uk, syllables }) => ({ id, sk, uk, syllables })),
    }));
    words.forEach((word, i) => word.file && form.append(`image-${i}`, word.file));
    setBusy(true);
    setError('');
    try {
      await api(topic ? 'PUT' : 'POST', topic ? `/api/temy/${topic.id}` : '/api/temy', form);
      router.push('/ucitel');
      router.refresh();
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    }
  };

  return (
    <form className="topic-form" onSubmit={submit}>
      <div className="sheet form">
        <div className="field-row">
          <label className="field">{t('form.sk')}<input name="title-sk" lang="sk" defaultValue={topic?.title_sk} maxLength={40} required /></label>
          <label className="field">{t('form.uk')}<input name="title-uk" lang="uk" defaultValue={topic?.title_uk} maxLength={40} required /></label>
        </div>
        <fieldset className="colors">
          <legend>{t('form.color')}</legend>
          {COLORS.map((color) => (
            <label key={color} className={`color cover-${color}`}>
              <input type="radio" name="color" value={color} defaultChecked={(topic?.color || 'blue') === color} aria-label={t(`color.${color}`)} />
            </label>
          ))}
        </fieldset>
      </div>
      <h2>{t('form.words')}</h2>
      <p className="note">{t('form.wordsHint')}</p>
      <ol className="word-rows">
        {words.map((word, i) => (
          <li key={word.key} className="sheet word-row">
            <label className="picture-input">
              {word.preview ? <img src={word.preview} alt="" width="120" height="120" /> : <FaImage aria-hidden="true" />}
              <span>{t(word.preview ? 'form.changePicture' : 'form.picture')}</span>
              <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" aria-label={`${t('form.word', { n: i + 1 })}: ${t('form.picture')}`}
                onChange={(event) => choose(word.key, event.target.files[0])} />
            </label>
            <div className="word-fields" role="group" aria-label={t('form.word', { n: i + 1 })}>
              <label className="field">{t('form.wordSk')}<input lang="sk" value={word.sk} maxLength={40} required onChange={(e) => change(word.key, { sk: e.target.value })} /></label>
              <label className="field">{t('form.syllables')}<input lang="sk" value={word.syllables} maxLength={60} placeholder="mač-ka" onChange={(e) => change(word.key, { syllables: e.target.value })} /></label>
              <label className="field">{t('form.wordUk')}<input lang="uk" value={word.uk} maxLength={60} required onChange={(e) => change(word.key, { uk: e.target.value })} /></label>
            </div>
            <button type="button" className="icon-button" disabled={words.length <= 4} aria-label={t('form.removeWord', { n: i + 1 })}
              onClick={() => setWords(words.filter((other) => other !== word))}><FaTrashCan /></button>
          </li>
        ))}
      </ol>
      {error && <p className="error" role="alert">{t(error)}</p>}
      <div className="actions actions-left">
        <button type="button" className="button button-quiet" disabled={words.length >= 20} onClick={() => setWords([...words, blank()])}>{t('form.addWord')}</button>
        <button className="button" disabled={busy}>{t('form.save')}</button>
      </div>
    </form>
  );
}
