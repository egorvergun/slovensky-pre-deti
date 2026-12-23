import { HttpError, requireUser, route } from '@/lib/auth';
import { transaction } from '@/lib/db';
import { dropUnusedImages, readTopicForm, storeImage } from '@/lib/topic-form';

async function requireOwnTopic(query, user, id) {
  const [topic] = /^\d{1,9}$/.test(id)
    ? await query('SELECT id FROM topics WHERE id = $1 AND owner_id = $2', [id, user.id])
    : [];
  if (!topic) throw new HttpError(404, 'err.data');
  return topic.id;
}

export const PUT = route(async (request, { id }) => {
  const user = await requireUser('teacher');
  const form = await readTopicForm(request);
  await transaction(async (query) => {
    const topicId = await requireOwnTopic(query, user, id);
    await query('UPDATE topics SET title_sk = $1, title_uk = $2, color = $3 WHERE id = $4', [
      form.sk, form.uk, form.color, topicId,
    ]);
    // Slová si nechávajú svoje id, aby žiaci neprišli o pokrok.
    const kept = [];
    for (const [position, word] of form.words.entries()) {
      const image = word.upload ? await storeImage(query, user.id, word.upload) : null;
      const [saved] = word.id
        ? await query(
            `UPDATE words SET sk = $1, uk = $2, syllables = $3, image = COALESCE($4, image), position = $5
             WHERE id = $6 AND topic_id = $7 RETURNING id`,
            [word.sk, word.uk, word.syllables, image, position, word.id, topicId]
          )
        : await query(
            `INSERT INTO words (sk, uk, syllables, image, position, topic_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
            [word.sk, word.uk, word.syllables, image, position, topicId]
          );
      if (!saved) throw new HttpError(400, 'err.data');
      kept.push(saved.id);
    }
    await query('DELETE FROM words WHERE topic_id = $1 AND NOT (id = ANY($2::int[]))', [topicId, kept]);
    await dropUnusedImages(query, user.id);
  });
  return { id: Number(id) };
});

export const DELETE = route(async (request, { id }) => {
  const user = await requireUser('teacher');
  await transaction(async (query) => {
    await query('DELETE FROM topics WHERE id = $1', [await requireOwnTopic(query, user, id)]);
    await dropUnusedImages(query, user.id);
  });
});
