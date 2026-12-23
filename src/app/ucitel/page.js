import Link from 'next/link';
import ClassHead from '@/components/ClassHead';
import HardWords from '@/components/HardWords';
import { pageUser } from '@/lib/auth';
import { classHardWords, classStudents, ownTopics, teacherClass } from '@/lib/data';
import { dayKey, lastDays } from '@/lib/learning';
import { getLocale, getT } from '@/lib/locale';

export const generateMetadata = async () => ({ title: (await getT())('nav.class') });

export default async function TeacherPage() {
  const user = await pageUser('teacher');
  const [t, locale, group] = [await getT(), await getLocale(), await teacherClass(user.id)];
  const [students, hard, topics] = await Promise.all([classStudents(group.id), classHardWords(group.id), ownTopics(user.id)]);
  const days = lastDays(14);
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const fullDate = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'UTC' });

  return (
    <main id="obsah" className="page">
      <ClassHead name={group.name} code={group.code} />

      <section className="sheet">
        <h2>{t('class.register')}</h2>
        {students.length === 0 ? <><h3>{t('class.empty')}</h3><p>{t('class.emptyText', { code: group.code })}</p></> : (
          <>
            <p>{t('class.registerText')}</p>
            <div className="table-scroll" tabIndex={0} role="region" aria-label={t('class.register')}>
              <table className="register">
                <thead>
                  <tr>
                    <th scope="col">{t('class.student')}</th>
                    {days.map((day) => (
                      <th key={day} scope="col" className="day"><abbr title={fullDate.format(new Date(day))}>{weekday.format(new Date(day))}<br />{Number(day.slice(8))}</abbr></th>
                    ))}
                    <th scope="col" className="number">{t('class.known')}</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <th scope="row"><Link href={`/ucitel/ziak/${student.id}`}>{student.name}</Link></th>
                      {days.map((day) => {
                        const total = student.practice.filter((row) => dayKey(row.created_at) === day).reduce((sum, row) => sum + row.total, 0);
                        return <td key={day} className="day">{total > 0 && <span className="mark">{total}</span>}</td>;
                      })}
                      <td className="number">{student.known}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      <div className="columns">
        <section>
          <h2>{t('class.hard')}</h2>
          <p>{t(hard.length ? 'class.hardText' : 'class.hardEmpty')}</p>
          <HardWords words={hard} t={t} />
        </section>
        <section>
          <h2>{t('class.topics')}</h2>
          {topics.length === 0 && <p>{t('class.topicsEmpty')}</p>}
          <ul className="own-topics">
            {topics.map((topic) => (
              <li key={topic.id} className={`cover-${topic.color}`}>
                <Link href={`/temy/${topic.id}`} lang="sk">{topic.title_sk}</Link>
                <span className="note">{t('class.words', { n: topic.words })}</span>
                <Link href={`/ucitel/temy/${topic.id}`} aria-label={`${t('class.edit')}: ${topic.title_sk}`}>{t('class.edit')}</Link>
              </li>
            ))}
          </ul>
          <Link href="/ucitel/temy/nova" className="button">{t('class.addTopic')}</Link>
        </section>
      </div>
    </main>
  );
}
