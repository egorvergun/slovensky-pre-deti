'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useT } from './Locale';

// Tlačidlo na nevratnú akciu: opýta sa, zavolá API a prejde na ďalšiu stránku.
export default function ConfirmButton({ question, url, goTo, children }) {
  const t = useT();
  const router = useRouter();
  const [error, setError] = useState('');
  const run = async () => {
    if (!window.confirm(question)) return;
    try {
      await api('DELETE', url);
      if (goTo) router.push(goTo);
      router.refresh();
    } catch (problem) {
      setError(problem.message);
    }
  };
  return (
    <>
      <button type="button" className="button button-danger" onClick={run}>{children}</button>
      {error && <p className="error" role="alert">{t(error)}</p>}
    </>
  );
}
