import { nextBox, REVIEW_DAYS } from './learning';

// Uloží jednu hru a posunie slová v opakovaní.
export async function saveResult(query, userId, { topicId, mode, answers, at = new Date() }) {
  const correct = answers.filter((answer) => answer.correct).length;
  await query(
    'INSERT INTO results (user_id, topic_id, mode, correct, total, created_at) VALUES ($1, $2, $3, $4, $5, $6)',
    [userId, topicId, mode, correct, answers.length, at.toISOString()]
  );
  for (const answer of answers) {
    const [previous] = await query(
      'SELECT box FROM word_progress WHERE user_id = $1 AND word_id = $2', [userId, answer.wordId]
    );
    // Karty slovo iba ukážu, preto ho neposúvajú.
    const scored = mode !== 'karty';
    if (!scored && previous) continue;
    const box = scored ? nextBox(previous?.box ?? 0, answer.correct) : 0;
    const due = new Date(at.getTime() + REVIEW_DAYS[box] * 86400000);
    await query(
      `INSERT INTO word_progress (user_id, word_id, box, tries, mistakes, due_at) VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (user_id, word_id) DO UPDATE SET box = excluded.box, due_at = excluded.due_at,
         tries = word_progress.tries + excluded.tries, mistakes = word_progress.mistakes + excluded.mistakes`,
      [userId, answer.wordId, box, scored ? 1 : 0, scored && !answer.correct ? 1 : 0, due.toISOString()]
    );
  }
  return correct;
}
