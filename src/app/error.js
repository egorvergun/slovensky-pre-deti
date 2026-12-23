'use client';

import { useT } from '@/components/Locale';

export default function ErrorPage({ reset }) {
  const t = useT();
  return (
    <main id="obsah" className="page page-narrow empty">
      <h1>{t('error.title')}</h1>
      <p>{t('err.server')}</p>
      <button type="button" className="button" onClick={reset}>{t('error.retry')}</button>
    </main>
  );
}
