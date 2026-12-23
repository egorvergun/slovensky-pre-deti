'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useT } from './Locale';

export default function JoinClass() {
  const t = useT();
  const router = useRouter();
  const [error, setError] = useState('');
  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await api('POST', '/api/trieda', { code: new FormData(event.currentTarget).get('code') });
      router.refresh();
    } catch (problem) {
      setError(problem.message);
    }
  };
  return (
    <form className="join" onSubmit={submit}>
      <label className="field">{t('auth.code')}<input name="code" className="code-input" maxLength={8} autoComplete="off" autoCapitalize="characters" required /></label>
      <button className="button">{t('account.join')}</button>
      {error && <p className="error" role="alert">{t(error)}</p>}
    </form>
  );
}
