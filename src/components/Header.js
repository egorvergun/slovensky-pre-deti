'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useLocale, useT } from './Locale';

export default function Header({ user }) {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  // Počas hry nič neodvádza pozornosť.
  if (/^\/(temy\/\d+\/\w+|opakovanie)/.test(pathname)) return null;

  const setLocale = async (next) => {
    await api('POST', '/api/jazyk', { locale: next });
    router.refresh();
  };
  const signOut = async () => {
    await api('POST', '/api/vstup/odhlasenie');
    router.push('/');
    router.refresh();
  };
  const link = (href, label) => (
    <Link href={href} className="nav-link" aria-current={pathname.startsWith(href) ? 'page' : undefined}>{label}</Link>
  );

  return (
    <header className="header">
      <a href="#obsah" className="skip">{t('nav.skip')}</a>
      <Link href="/" className="brand">
        <img src="/maskot.webp" alt="" width="44" height="43" />
        <span>{t('app')}</span>
      </Link>
      <nav className="nav">
        {link('/temy', t('nav.topics'))}
        {user?.role === 'teacher' && link('/ucitel', t('nav.class'))}
        {user && link('/ucet', t('nav.account'))}
        {user
          ? <button type="button" className="nav-link" onClick={signOut}>{t('nav.signout')}</button>
          : link('/prihlasenie', t('nav.signin'))}
      </nav>
      <div className="languages">
        <button type="button" lang="sk" aria-pressed={locale === 'sk'} aria-label="Slovensky" onClick={() => setLocale('sk')}>SK</button>
        <button type="button" lang="uk" aria-pressed={locale === 'uk'} aria-label="Українською" onClick={() => setLocale('uk')}>УК</button>
      </div>
    </header>
  );
}
