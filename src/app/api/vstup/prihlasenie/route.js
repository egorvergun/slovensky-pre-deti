import bcrypt from 'bcryptjs';
import { createSession, HttpError, readJson, route } from '@/lib/auth';
import { query } from '@/lib/db';

const WINDOW = 15 * 60 * 1000;
const MAX_FAILS = 10;
const fails = (globalThis.__loginFails ||= new Map());
const DUMMY = bcrypt.hashSync('nikto-nema-toto-heslo', 10);

export const POST = route(async (request) => {
  const body = await readJson(request);
  const email = String(body.email ?? '').trim().toLowerCase();
  const now = Date.now();
  for (const [key, entry] of fails) if (now - entry.since > WINDOW) fails.delete(key);
  if ((fails.get(email)?.count ?? 0) >= MAX_FAILS) throw new HttpError(429, 'err.many');

  const [user] = await query('SELECT id, role, password_hash FROM users WHERE email = $1', [email]);
  // Porovnáva sa vždy, aby čas odpovede neprezradil, či účet existuje.
  const matches = await bcrypt.compare(String(body.password ?? ''), user?.password_hash || DUMMY);
  if (!user?.password_hash || !matches) {
    const entry = fails.get(email) || { count: 0, since: now };
    entry.count++;
    fails.set(email, entry);
    throw new HttpError(401, 'err.login');
  }
  fails.delete(email);
  await createSession(user.id);
  return { role: user.role };
});
