import { cleanText, findClass, newClassCode } from '@/lib/accounts';
import { readJson, requireUser, route } from '@/lib/auth';
import { query } from '@/lib/db';

// Učiteľ: premenovať triedu alebo vytvoriť nový kód.
export const PATCH = route(async (request) => {
  const user = await requireUser('teacher');
  const body = await readJson(request);
  if (body.newCode) {
    const code = newClassCode();
    await query('UPDATE classes SET code = $1 WHERE teacher_id = $2', [code, user.id]);
    return { code };
  }
  const name = cleanText(body.name, 40, 'err.name');
  await query('UPDATE classes SET name = $1 WHERE teacher_id = $2', [name, user.id]);
  return { name };
});

// Žiak: vstúpiť do triedy a odísť z nej.
export const POST = route(async (request) => {
  const user = await requireUser('student');
  const { code } = await readJson(request);
  await query('UPDATE users SET class_id = $1 WHERE id = $2', [await findClass(query, code), user.id]);
});

export const DELETE = route(async () => {
  const user = await requireUser('student');
  await query('UPDATE users SET class_id = NULL WHERE id = $1', [user.id]);
});
