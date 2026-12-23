import Link from 'next/link';
import { FaEarListen, FaMicrophone, FaPuzzlePiece, FaRegImages } from 'react-icons/fa6';
import DemoButtons from '@/components/DemoButtons';
import TryIt from '@/components/TryIt';
import { query } from '@/lib/db';
import { MODES } from '@/lib/learning';
import { getT } from '@/lib/locale';

const ICONS = { karty: FaRegImages, najdi: FaEarListen, poskladaj: FaPuzzlePiece, povedz: FaMicrophone };
// Prvé slovo je hľadané, číslo určuje jeho miesto medzi obrázkami.
const ROUNDS = [['mačka', 1, 'pes', 'slon'], ['jablko', 2, 'hruška', 'citrón'], ['autobus', 0, 'lietadlo', 'električka'], ['tekvica', 1, 'mrkva', 'cibuľa']];

export default async function Home() {
  const t = await getT();
  const names = ROUNDS.flat().filter((item) => typeof item === 'string');
  const words = await query(
    `SELECT w.id, w.sk, w.syllables, w.image FROM words w JOIN topics t ON t.id = w.topic_id
     WHERE t.slug IS NOT NULL AND w.sk = ANY($1::text[])`, [names]
  );
  const find = (sk) => words.find((word) => word.sk === sk);
  const rounds = ROUNDS.map(([target, place, ...others]) => ({
    target: find(target), choices: others.toSpliced(place, 0, target).map(find),
  }));

  return (
    <main id="obsah">
      <section className="hero">
        <div className="hero-text">
          <h1>{t('home.title')}</h1>
          <p>{t('home.lead')}</p>
          <Link href="/temy" className="button button-large">{t('home.start')}</Link>
        </div>
        <TryIt rounds={rounds} />
      </section>
      <section className="page ways">
        <h2>{t('home.gamesTitle')}</h2>
        <ul>
          {MODES.map((mode) => {
            const Icon = ICONS[mode];
            return <li key={mode}><Icon aria-hidden="true" /><h3>{t(`mode.${mode}`)}</h3><p>{t(`mode.${mode}.text`)}</p></li>;
          })}
        </ul>
        <p className="ways-note">{t('home.syllables')}</p>
      </section>
      <section className="teachers">
        <div className="page">
          <h2>{t('home.teacherTitle')}</h2>
          <p>{t('home.teacherText')}</p>
          <DemoButtons />
        </div>
      </section>
    </main>
  );
}
