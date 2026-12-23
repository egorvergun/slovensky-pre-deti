import { cookies } from 'next/headers';
import { readJson, route } from '@/lib/auth';

export const POST = route(async (request) => {
  const { locale } = await readJson(request);
  (await cookies()).set('jazyk', locale === 'uk' ? 'uk' : 'sk', { path: '/', maxAge: 31536000, sameSite: 'lax' });
});
