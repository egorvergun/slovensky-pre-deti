'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useT } from './Locale';

export default function AuthForm({ signup }) {
  const t = useT();
  const router = useRouter();
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const result = await api('POST', signup ? '/api/vstup/registracia' : '/api/vstup/prihlasenie', values);
      router.push(result.role === 'teacher' ? '/ucitel' : '/temy');
      router.refresh();
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    }
  };

  return (
    <main id="obsah" className="page page-narrow">
      <form className="sheet form" method="post" onSubmit={submit}>
        <h1>{t(signup ? 'auth.signup' : 'auth.signin')}</h1>
        {signup && (
          <>
            <fieldset className="roles">
              <legend>{t('auth.who')}</legend>
              {['student', 'teacher'].map((value) => (
                <label key={value} className="role">
                  <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} />
                  {t(`auth.${value}`)}
                </label>
              ))}
            </fieldset>
            <label className="field">{t('auth.name')}<input name="name" autoComplete="name" maxLength={60} required /></label>
          </>
        )}
        <label className="field">{t('auth.email')}<input type="email" name="email" autoComplete="email" maxLength={200} required /></label>
        <label className="field">
          {t('auth.password')}
          <input type="password" name="password" autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 8 : undefined} required />
          {signup && <span className="note">{t('auth.passwordHint')}</span>}
        </label>
        {signup && role === 'student' && (
          <label className="field">
            {t('auth.code')}<input name="code" className="code-input" maxLength={8} autoComplete="off" autoCapitalize="characters" />
            <span className="note">{t('auth.codeHint')}</span>
          </label>
        )}
        {error && <p className="error" role="alert">{t(error)}</p>}
        <button className="button" disabled={busy}>{t(signup ? 'nav.signup' : 'nav.signin')}</button>
        <Link href={signup ? '/prihlasenie' : '/registracia'}>{t(signup ? 'auth.toSignin' : 'auth.toSignup')}</Link>
      </form>
    </main>
  );
}
