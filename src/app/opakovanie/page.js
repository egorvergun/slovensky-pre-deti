import Link from 'next/link';
import Game from '@/components/Game';
import { pageUser } from '@/lib/auth';
import { dueWords, listTopics } from '@/lib/data';
import { query } from '@/lib/db';
import { getT } from '@/lib/locale';

export default async function ReviewPage() {
  const user = await pageUser('student');
  const words = await dueWords(user.id);
  if (!words.length) {
    const t = await getT();
    return (
      <main id="obsah" className="page page-narrow empty">
        <img src="/maskot.webp" alt="" width="150" height="146" />
        <h1>{t('review.empty')}</h1>
        <p>{t('review.emptyText')}</p>
        <Link href="/temy" className="button">{t('result.topics')}</Link>
      </main>
    );
  }
  // Nesprávne možnosti sa vyberajú zo všetkých tém, ktoré žiak vidí.
  const topics = await listTopics(user);
  const choices = await query('SELECT id, sk, image FROM words WHERE topic_id = ANY($1::int[])', [topics.map((topic) => topic.id)]);
  return <Game mode="najdi" topicId={null} words={words} choices={choices} signedIn backHref="/temy" />;
}
