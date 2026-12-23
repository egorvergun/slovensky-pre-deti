import bcrypt from 'bcryptjs';
import { cleanText, createTeacherClass, findClass } from '@/lib/accounts';
import { createSession, HttpError, readJson, route } from '@/lib/auth';
import { transaction } from '@/lib/db';

export const POST = route(async (request) => {
  const body = await readJson(request);
  const name = cleanText(body.name, 60, 'err.name');
  const email = cleanText(body.email, 200, 'err.email').toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'err.email');
  // bcrypt číta iba prvých 72 bajtov hesla
  if (typeof body.password !== 'string' || body.password.length < 8 || Buffer.byteLength(body.password) > 72) {
    throw new HttpError(400, 'err.password');
  }
  if (body.role !== 'student' && body.role !== 'teacher') throw new HttpError(400, 'err.data');
  const passwordHash = await bcrypt.hash(body.password, 10);

  const id = await transaction(async (query) => {
    const classId = body.role === 'student' && body.code ? await findClass(query, body.code) : null;
    const [user] = await query(
      `INSERT INTO users (name, email, password_hash, role, class_id) VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING RETURNING id`,
      [name, email, passwordHash, body.role, classId]
    );
    if (!user) throw new HttpError(409, 'err.exists');
    if (body.role === 'teacher') await createTeacherClass(query, user.id, 'Moja trieda');
    return user.id;
  });
  await createSession(id);
  return { role: body.role };
});
