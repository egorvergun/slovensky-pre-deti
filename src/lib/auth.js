import crypto from 'node:crypto';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import { query } from './db';

const COOKIE = 'relacia';
const SESSION_DAYS = 30;
const hash = (token) => crypto.createHash('sha256').update(token).digest('hex');

export class HttpError extends Error {
  // key je kľúč prekladu zo súboru i18n.js
  constructor(status, key) {
    super(key);
    this.status = status;
  }
}

export async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_DAYS * 86400000);
  await query('DELETE FROM sessions WHERE expires_at < now()');
  await query('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)', [
    hash(token), userId, expires.toISOString(),
  ]);
  const secure = (await headers()).get('x-forwarded-proto') === 'https';
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure, path: '/', expires });
}

export async function endSession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await query('DELETE FROM sessions WHERE token_hash = $1', [hash(token)]);
  store.delete(COOKIE);
}

export const currentUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [user] = await query(
    `SELECT u.id, u.name, u.email, u.role, u.class_id, u.demo_until FROM sessions s
     JOIN users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [hash(token)]
  );
  return user || null;
});

// Pre stránky: neprihláseného pošle na prihlásenie.
export async function pageUser(role) {
  const user = await currentUser();
  if (!user) redirect('/prihlasenie');
  if (role && user.role !== role) redirect('/temy');
  return user;
}

// Pre API: neprihlásený dostane chybu.
export async function requireUser(role) {
  const user = await currentUser();
  if (!user) throw new HttpError(401, 'err.signin');
  if (role && user.role !== role) throw new HttpError(403, 'err.forbidden');
  return user;
}

export async function readJson(request) {
  try {
    const body = await request.json();
    if (body && typeof body === 'object') return body;
  } catch {}
  throw new HttpError(400, 'err.data');
}

export const route = (handler) => async (request, context) => {
  try {
    // Zmeny prijímame iba z vlastnej stránky (ochrana pred CSRF).
    const origin = request.headers.get('origin');
    if (request.method !== 'GET' && origin && new URL(origin).host !== request.headers.get('host')) {
      throw new HttpError(403, 'err.forbidden');
    }
    const result = await handler(request, await context?.params);
    return result instanceof Response ? result : NextResponse.json(result ?? { ok: true });
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error('Chyba API:', error);
    return NextResponse.json({ error: 'err.server' }, { status: 500 });
  }
};
