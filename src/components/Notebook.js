import Link from 'next/link';
import { FaStar } from 'react-icons/fa6';
import { SCORED_MODES } from '@/lib/learning';

// Téma ako školský zošit s nálepkou.
export default function Notebook({ topic, locale, t }) {
  const stars = SCORED_MODES.reduce((sum, mode) => sum + (topic.stars[mode] || 0), 0);
  return (
    <Link href={`/temy/${topic.id}`} className={`notebook cover-${topic.color}`}>
      <span className="notebook-pictures">
        {topic.images.map((src) => <img key={src} src={src} alt="" width="96" height="96" />)}
      </span>
      <span className="notebook-label">
        <span className="notebook-title" lang="sk">{topic.title_sk}</span>
        {locale === 'uk' && <span className="notebook-translation">{topic.title_uk}</span>}
        <span className="notebook-stars" role="img" aria-label={t('topics.stars', { n: stars })}>
          <FaStar className="star star-on" aria-hidden="true" /> {stars} / 9
        </span>
      </span>
    </Link>
  );
}
