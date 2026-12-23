import { notFound } from 'next/navigation';
import Game from '@/components/Game';
import { currentUser } from '@/lib/auth';
import { getTopic } from '@/lib/data';
import { MODES } from '@/lib/learning';

export default async function GamePage({ params }) {
  const { id, hra } = await params;
  const user = await currentUser();
  const topic = MODES.includes(hra) && (await getTopic(user, id));
  if (!topic) notFound();
  return <Game mode={hra} topicId={topic.id} words={topic.words} signedIn={user?.role === 'student'} backHref={`/temy/${topic.id}`} />;
}
