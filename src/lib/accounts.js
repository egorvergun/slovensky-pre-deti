import crypto from 'node:crypto';
import { HttpError } from './auth';

// Bez znakov, ktoré si deti pletú: 0/O, 1/I/L.
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newClassCode = () =>
  Array.from({ length: 6 }, () => ALPHABET[crypto.randomInt(ALPHABET.length)]).join('');

export const cleanCode = (value) => String(value ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

export function cleanText(value, max, error = 'err.data') {
  const text = typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
  if (!text || text.length > max) throw new HttpError(400, error);
  return text;
}

export async function findClass(query, code) {
  const [found] = await query('SELECT id FROM classes WHERE code = $1', [cleanCode(code)]);
  if (!found) throw new HttpError(404, 'err.code');
  return found.id;
}

export async function createTeacherClass(query, teacherId, name) {
  const [created] = await query(
    'INSERT INTO classes (teacher_id, name, code) VALUES ($1, $2, $3) RETURNING id',
    [teacherId, name, newClassCode()]
  );
  return created.id;
}
