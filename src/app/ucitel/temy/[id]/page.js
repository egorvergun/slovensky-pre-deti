import Link from 'next/link';
import { notFound } from 'next/navigation';
import ConfirmButton from '@/components/ConfirmButton';
import TopicForm from '@/components/TopicForm';
import { pageUser } from '@/lib/auth';
import { getTopic } from '@/lib/data';
import { getT } from '@/lib/locale';

export default async function EditTopicPage({ params }) {
  const user = await pageUser('teacher');
  const [topic, t] = [await getTopic(user, (await params).id), await getT()];
  if (topic?.owner_id !== user.id) notFound();
  return (
    <main id="obsah" className="page page-form">
      <Link href="/ucitel">{t('class.back')}</Link>
      <h1>{t('form.edit')}</h1>
      <TopicForm topic={topic} />
      <ConfirmButton url={`/api/temy/${topic.id}`} goTo="/ucitel" question={t('form.deleteAsk')}>{t('form.delete')}</ConfirmButton>
    </main>
  );
}
