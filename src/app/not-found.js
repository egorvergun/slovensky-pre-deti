import Link from 'next/link';
import { getT } from '@/lib/locale';

export default async function NotFound() {
  const t = await getT();
  return (
    <main id="obsah" className="page page-narrow empty">
      <h1>{t('notfound.title')}</h1>
      <p>{t('notfound.text')}</p>
      <Link href="/temy" className="button">{t('result.topics')}</Link>
    </main>
  );
}
