import { endSession, requireUser, route } from '@/lib/auth';
import { query } from '@/lib/db';

// Zmaže účet aj všetky výsledky, triedu a témy (ON DELETE CASCADE).
export const DELETE = route(async () => {
  const user = await requireUser();
  await endSession();
  await query('DELETE FROM users WHERE id = $1', [user.id]);
});
