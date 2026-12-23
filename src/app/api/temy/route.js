import { requireUser, route } from '@/lib/auth';
import { insertWords, transaction } from '@/lib/db';
import { HttpError } from '@/lib/auth';
import { readTopicForm, storeImage } from '@/lib/topic-form';

export const POST = route(async (request) => {
  const user = await requireUser('teacher');
  const topic = await readTopicForm(request);
  if (topic.words.some((word) => !word.upload)) throw new HttpError(400, 'err.wordFields');

  return transaction(async (query) => {
    const [{ count }] = await query('SELECT count(*)::int AS count FROM topics WHERE owner_id = $1', [user.id]);
    if (count >= 30) throw new HttpError(400, 'err.topics');
    const [created] = await query(
      'INSERT INTO topics (title_sk, title_uk, color, owner_id) VALUES ($1, $2, $3, $4) RETURNING id',
      [topic.sk, topic.uk, topic.color, user.id]
    );
    for (const word of topic.words) word.image = await storeImage(query, user.id, word.upload);
    await insertWords(query, created.id, topic.words);
    return { id: created.id };
  });
});
