import crypto from 'node:crypto';
import { cleanText } from './accounts';
import { HttpError } from './auth';

export const COLORS = ['green', 'blue', 'red', 'orange', 'purple', 'teal', 'slate'];
const MAX_BYTES = 2 * 1024 * 1024;

// Typ obrázka sa zisťuje z obsahu, nie z názvu súboru.
export function imageType(buffer) {
  const text = (from, to) => buffer.toString('latin1', from, to);
  if (buffer.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'image/png';
  if (buffer.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return 'image/jpeg';
  if (/^GIF8[79]a$/.test(text(0, 6))) return 'image/gif';
  if (text(0, 4) === 'RIFF' && text(8, 12) === 'WEBP') return 'image/webp';
  return null;
}

// Formulár: pole "topic" s JSON a súbory "image-0", "image-1", …
export async function readTopicForm(request) {
  let form;
  let topic;
  try {
    form = await request.formData();
    topic = JSON.parse(form.get('topic'));
  } catch {
    throw new HttpError(400, 'err.data');
  }
  if (!topic || !Array.isArray(topic.words)) throw new HttpError(400, 'err.data');
  if (topic.words.length < 4 || topic.words.length > 20) throw new HttpError(400, 'err.words');

  const words = [];
  for (const [i, word] of topic.words.entries()) {
    const sk = cleanText(word?.sk, 40, 'err.wordFields');
    const uk = cleanText(word?.uk, 60, 'err.wordFields');
    const syllables = String(word.syllables || sk).trim().replace(/\s+/g, ' ');
    if (syllables.replaceAll('-', '') !== sk.replaceAll('-', '')) throw new HttpError(400, 'err.syllables');

    const file = form.get(`image-${i}`);
    if (file && typeof file !== 'string') {
      if (file.size > MAX_BYTES) throw new HttpError(400, 'err.imageSize');
      const data = Buffer.from(await file.arrayBuffer());
      const mime = imageType(data);
      if (!mime) throw new HttpError(400, 'err.imageType');
      words.push({ sk, uk, syllables, id: Number.isInteger(word.id) ? word.id : null, upload: { id: crypto.randomUUID(), mime, data } });
    } else if (Number.isInteger(word.id)) {
      words.push({ sk, uk, syllables, id: word.id });
    } else {
      throw new HttpError(400, 'err.wordFields');
    }
  }
  return {
    sk: cleanText(topic.sk, 40, 'err.title'),
    uk: cleanText(topic.uk, 40, 'err.title'),
    color: COLORS.includes(topic.color) ? topic.color : 'blue',
    words,
  };
}

export async function storeImage(query, ownerId, upload) {
  await query('INSERT INTO images (id, owner_id, mime, data) VALUES ($1, $2, $3, $4)', [
    upload.id, ownerId, upload.mime, upload.data,
  ]);
  return `/api/obrazky/${upload.id}`;
}

export const dropUnusedImages = (query, ownerId) =>
  query(
    `DELETE FROM images i WHERE i.owner_id = $1
     AND NOT EXISTS (SELECT 1 FROM words w WHERE w.image = '/api/obrazky/' || i.id)`,
    [ownerId]
  );
