import { cookies } from 'next/headers';
import { translator } from './i18n';

export async function getLocale() {
  return (await cookies()).get('jazyk')?.value === 'uk' ? 'uk' : 'sk';
}
export const getT = async () => translator(await getLocale());
