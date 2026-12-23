import '@fontsource/andika/400.css';
import '@fontsource/andika/700.css';
import '@fontsource-variable/shantell-sans';
import './globals.css';
import Header from '@/components/Header';
import { LocaleProvider } from '@/components/Locale';
import { currentUser } from '@/lib/auth';
import { getLocale, getT } from '@/lib/locale';

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#d5e8f8' };

export async function generateMetadata() {
  const t = await getT();
  return { title: { default: t('app'), template: `%s | ${t('app')}` }, description: t('app.description') };
}

export default async function RootLayout({ children }) {
  const [locale, user] = [await getLocale(), await currentUser()];
  return (
    <html lang={locale}>
      <body>
        <LocaleProvider locale={locale}>
          <Header user={user && { role: user.role }} />
          {children}
        </LocaleProvider>
      </body>
    </html>
  );
}
