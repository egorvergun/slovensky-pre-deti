import ConfirmButton from '@/components/ConfirmButton';
import JoinClass from '@/components/JoinClass';
import { pageUser } from '@/lib/auth';
import { query } from '@/lib/db';
import { getT } from '@/lib/locale';

export const generateMetadata = async () => ({ title: (await getT())('nav.account') });

export default async function AccountPage() {
  const user = await pageUser();
  const t = await getT();
  const [group] = user.class_id
    ? await query('SELECT c.name, u.name AS teacher FROM classes c JOIN users u ON u.id = c.teacher_id WHERE c.id = $1', [user.class_id])
    : [];
  return (
    <main id="obsah" className="page page-narrow">
      <h1>{t('account.title')}</h1>
      <p>{user.name}<br />{!user.demo_until && user.email}</p>
      {user.role === 'student' && (
        <section className="sheet">
          <h2>{t('account.class')}</h2>
          {group ? (
            <>
              <p>{t('account.inClass', group)}</p>
              <ConfirmButton url="/api/trieda" question={t('account.leaveAsk')}>{t('account.leave')}</ConfirmButton>
            </>
          ) : <><p>{t('account.noClass')}</p><JoinClass /></>}
        </section>
      )}
      <section className="sheet">
        <h2>{t('account.delete')}</h2>
        <p>{t('account.deleteText')}</p>
        <ConfirmButton url="/api/ucet" goTo="/" question={t('account.deleteAsk', { email: user.demo_until ? user.name : user.email })}>{t('account.delete')}</ConfirmButton>
      </section>
    </main>
  );
}
