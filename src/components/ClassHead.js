'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useT } from './Locale';

export default function ClassHead({ name, code }) {
  const t = useT();
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const change = async (body) => {
    setError('');
    try {
      await api('PATCH', '/api/trieda', body);
      router.refresh();
    } catch (problem) {
      setError(problem.message);
    }
  };
  const rename = () => {
    const next = window.prompt(t('class.renameAsk'), name);
    if (next?.trim()) change({ name: next });
  };
  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="class-head">
      <div>
        <h1>{name}</h1>
        <button type="button" className="link" onClick={rename}>{t('class.rename')}</button>
        {error && <p className="error" role="alert">{t(error)}</p>}
      </div>
      <div className="class-code">
        <h2>{t('class.code')}</h2>
        <div className="class-code-row">
          <strong>{code}</strong>
          <button type="button" className="button button-quiet" onClick={copy} aria-live="polite">{t(copied ? 'class.copied' : 'class.copy')}</button>
        </div>
        <p className="note">{t('class.codeHint')}</p>
        <button type="button" className="link" onClick={() => window.confirm(t('class.newCodeAsk')) && change({ newCode: true })}>{t('class.newCode')}</button>
      </div>
    </div>
  );
}
