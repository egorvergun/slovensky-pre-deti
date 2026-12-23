import Link from 'next/link';
import { notFound } from 'next/navigation';
import ConfirmButton from '@/components/ConfirmButton';
import HardWords from '@/components/HardWords';
import { pageUser } from '@/lib/auth';
import { studentHardWords, studentSummary } from '@/lib/data';
import { query } from '@/lib/db';
import { streak } from '@/lib/learning';
import { getLocale, getT } from '@/lib/locale';

export default async function StudentPage({ params }) {
  const user = await pageUser('teacher');
  const [{ id }, t, locale] = [await params, await getT(), await getLocale()];
  const [student] = /^\d{1,9}$/.test(id)
    ? await query('SELECT u.id, u.name FROM users u JOIN classes c ON c.id = u.class_id WHERE u.id = $1 AND c.teacher_id = $2', [id, user.id])
    : [];
  if (!student) notFound();
  const [summary, hard, results] = await Promise.all([
    studentSummary(student.id),
    studentHardWords(student.id),
    query(
      `SELECT r.id, r.mode, r.correct, r.total, r.created_at, t.title_sk FROM results r LEFT JOIN topics t ON t.id = r.topic_id
       WHERE r.user_id = $1 ORDER BY r.created_at DESC LIMIT 20`, [student.id]
    ),
  ]);
  const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'Europe/Bratislava' });

  return (
    <main id="obsah" className="page">
      <Link href="/ucitel">{t('class.back')}</Link>
      <h1>{student.name}</h1>
      <p>{t('topics.known', { n: summary.known })}<br />{t('topics.streak', { n: streak(summary.dates) })}</p>
      <div className="columns">
        <section className="sheet">
          <h2>{t('student.results')}</h2>
          {results.length === 0 ? <p>{t('student.none')}</p> : (
            <div className="table-scroll" tabIndex={0} role="region" aria-label={t('student.results')}>
              <table>
                <thead><tr><th scope="col">{t('student.date')}</th><th scope="col">{t('student.topic')}</th><th scope="col">{t('student.game')}</th><th scope="col" className="number">{t('student.score')}</th></tr></thead>
                <tbody>
                  {results.map((row) => (
                    <tr key={row.id}>
                      <td>{date.format(new Date(row.created_at))}</td><td>{row.title_sk || t('student.review')}</td><td>{t(`mode.${row.mode}`)}</td>
                      <td className="number">{row.mode === 'karty' ? '' : `${row.correct} / ${row.total}`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
        <section>
          <h2>{t('class.hard')}</h2>
          {hard.length === 0 && <p>{t('class.hardEmpty')}</p>}
          <HardWords words={hard} t={t} />
        </section>
      </div>
      <ConfirmButton url={`/api/trieda/ziaci/${student.id}`} goTo="/ucitel" question={t('student.removeAsk', { name: student.name })}>{t('student.remove')}</ConfirmButton>
    </main>
  );
}
