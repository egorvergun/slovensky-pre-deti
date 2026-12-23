import { HttpError, readJson, requireUser, route } from '@/lib/auth';
import { getTopic } from '@/lib/data';
import { query, transaction } from '@/lib/db';
import { MODES } from '@/lib/learning';
import { saveResult } from '@/lib/progress';

export const POST = route(async (request) => {
  const user = await requireUser('student');
  const { topicId = null, mode, answers } = await readJson(request);
  const ids = Array.isArray(answers) ? answers.map((answer) => answer?.wordId) : [];
  const valid =
    MODES.includes(mode) && ids.length > 0 && ids.length <= 40 && new Set(ids).size === ids.length &&
    ids.every(Number.isInteger) && answers.every((answer) => typeof answer.correct === 'boolean');
  if (!valid) throw new HttpError(400, 'err.data');

  // Žiak smie uložiť iba slová z témy, ktorú vidí, alebo slová zo svojho opakovania.
  const allowed = topicId === null
    ? (await query('SELECT word_id AS id FROM word_progress WHERE user_id = $1', [user.id])).map((row) => row.id)
    : (await getTopic(user, topicId))?.words.map((word) => word.id);
  if (!allowed || !ids.every((id) => allowed.includes(id))) throw new HttpError(400, 'err.data');

  const correct = await transaction((tx) => saveResult(tx, user.id, { topicId, mode, answers }));
  return { correct, total: answers.length };
});
