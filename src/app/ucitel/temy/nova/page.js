import Link from 'next/link';
import TopicForm from '@/components/TopicForm';
import { pageUser } from '@/lib/auth';
import { getT } from '@/lib/locale';

export default async function NewTopicPage() {
  await pageUser('teacher');
  const t = await getT();
  return (
    <main id="obsah" className="page page-form">
      <Link href="/ucitel">{t('class.back')}</Link>
      <h1>{t('form.new')}</h1>
      <TopicForm />
    </main>
  );
}
