'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useT } from './Locale';

export default function DemoButtons() {
  const t = useT();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const start = async (role) => {
    setBusy(true);
    setError('');
    try {
      await api('POST', '/api/vstup/ukazka', { role });
      router.push(role === 'teacher' ? '/ucitel' : '/temy');
      router.refresh();
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    }
  };

  return (
    <div className="demo">
      <div className="actions">
        <button type="button" className="button" disabled={busy} onClick={() => start('teacher')}>{t('home.demoTeacher')}</button>
        <button type="button" className="button button-quiet" disabled={busy} onClick={() => start('student')}>{t('home.demoStudent')}</button>
      </div>
      <p className="note">{t('home.demoNote')}</p>
      {error && <p className="error" role="alert">{t(error)}</p>}
    </div>
  );
}
