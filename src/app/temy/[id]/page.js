import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FaCheck, FaEarListen, FaMicrophone, FaPuzzlePiece, FaRegImages } from 'react-icons/fa6';
import Stars from '@/components/Stars';
import VoiceNotice from '@/components/VoiceNotice';
import WordGrid from '@/components/WordGrid';
import { currentUser } from '@/lib/auth';
import { getTopic } from '@/lib/data';
import { MODES } from '@/lib/learning';
import { getT } from '@/lib/locale';

const ICONS = { karty: FaRegImages, najdi: FaEarListen, poskladaj: FaPuzzlePiece, povedz: FaMicrophone };

export default async function TopicPage({ params }) {
  const [{ id }, t, user] = [await params, await getT(), await currentUser()];
  const topic = await getTopic(user, id);
  if (!topic) notFound();

  return (
    <main id="obsah" className="page">
      <Link href="/temy">{t('topic.back')}</Link>
      <h1 lang="sk">{topic.title_sk}</h1>
      <p className="translation" lang="uk">{topic.title_uk}</p>
      <h2>{t('topic.games')}</h2>
      <ul className="games">
        {MODES.map((mode) => {
          const Icon = ICONS[mode];
          const stars = topic.stars[mode] || 0;
          return (
            <li key={mode}>
              <Link href={`/temy/${topic.id}/${mode}`} className={`game-link game-${mode}`}>
                <Icon className="game-icon" aria-hidden="true" />
                <span className="game-name">{t(`mode.${mode}`)}</span>
                <span className="game-text">{t(`mode.${mode}.text`)}</span>
                {mode === 'karty'
                  ? stars > 0 && <span className="game-done"><FaCheck aria-hidden="true" /> {t('topic.done')}</span>
                  : <Stars count={stars} label={t('result.stars', { n: stars })} />}
              </Link>
            </li>
          );
        })}
      </ul>
      <h2>{t('topic.words')}</h2>
      <p>{t('topic.tap')}</p>
      <VoiceNotice />
      <WordGrid words={topic.words} />
    </main>
  );
}
