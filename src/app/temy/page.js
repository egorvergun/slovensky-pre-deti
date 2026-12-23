import Link from 'next/link';
import Notebook from '@/components/Notebook';
import { currentUser } from '@/lib/auth';
import { listTopics, studentSummary } from '@/lib/data';
import { streak } from '@/lib/learning';
import { getLocale, getT } from '@/lib/locale';

export const generateMetadata = async () => ({ title: (await getT())('nav.topics') });

export default async function TopicsPage() {
  const [t, locale, user] = [await getT(), await getLocale(), await currentUser()];
  const student = user?.role === 'student';
  const [topics, summary] = await Promise.all([listTopics(user), student ? studentSummary(user.id) : null]);

  return (
    <main id="obsah" className="page">
      <h1>{student ? t('topics.hello', { name: user.name }) : t('topics.title')}</h1>
      {!user && <p>{t('topics.guest')} <Link href="/registracia">{t('nav.signup')}</Link></p>}
      {summary && (
        <div className="today">
          <img src="/maskot.webp" alt="" width="110" height="107" />
          <div>
            <p>{t('topics.streak', { n: streak(summary.dates) })}</p>
            <p>{t('topics.known', { n: summary.known })}</p>
          </div>
          {summary.due > 0 && (
            <div className="today-review">
              <p>{t('topics.reviewText', { n: summary.due })}</p>
              <Link href="/opakovanie" className="button">{t('topics.reviewStart')}</Link>
            </div>
          )}
        </div>
      )}
      <div className="notebooks">
        {topics.map((topic) => <Notebook key={topic.id} topic={topic} locale={locale} t={t} />)}
      </div>
    </main>
  );
}
