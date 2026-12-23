import crypto from 'node:crypto';
import { createTeacherClass } from './accounts';
import { HttpError } from './auth';
import { saveResult } from './progress';

// meno, podiel správnych odpovedí, pred koľkými dňami cvičilo (dve hry v jeden deň = číslo dvakrát)
const STUDENTS = [
  ['Sofia', 0.95, [24, 22, 20, 17, 15, 13, 12, 12, 10, 9, 7, 6, 4, 3, 3, 2, 1]],
  ['Artem', 0.8, [23, 19, 16, 12, 9, 8, 5, 5, 2, 1]],
  ['Daryna', 0.9, [25, 21, 18, 14, 11, 10, 8, 7, 7, 4, 3, 1]],
  ['Maksym', 0.68, [22, 13, 6, 6, 5]],
  ['Oliver', 0.86, [20, 17, 10, 7, 6, 3, 3, 1]],
  ['Zlata', 0.75, [18, 9, 8, 2]],
];
const HARD = ['čerešňa', 'broskyňa', 'štyri', 'vták', 'zajac'];
const MODES = ['najdi', 'najdi', 'poskladaj', 'povedz'];

export async function createDemo(query) {
  await query('DELETE FROM users WHERE demo_until < now()');
  const [{ count }] = await query('SELECT count(*)::int AS count FROM users WHERE demo_until IS NOT NULL');
  if (count > 2000) throw new HttpError(429, 'err.many');
  const group = crypto.randomBytes(6).toString('hex');
  const until = new Date(Date.now() + 86400000).toISOString();
  const addUser = async (name, role, classId) =>
    (await query(
      `INSERT INTO users (name, email, role, class_id, demo_until) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [name, `${name.toLowerCase().replace(/[^a-z]/g, '')}-${group}@ukazka.invalid`, role, classId, until]
    ))[0].id;

  const teacher = await addUser('Jana Nováková', 'teacher', null);
  const classId = await createTeacherClass(query, teacher, '2. B');
  const topics = await query(
    `SELECT t.id, json_agg(json_build_object('id', w.id, 'sk', w.sk) ORDER BY w.position) AS words
     FROM topics t JOIN words w ON w.topic_id = t.id WHERE t.slug IN ('zvierata', 'farby', 'cisla', 'ovocie')
     GROUP BY t.id ORDER BY t.id`
  );

  let student;
  for (const [name, skill, days] of STUDENTS) {
    const id = await addUser(name, 'student', classId);
    student ??= id;
    for (const [i, daysAgo] of days.entries()) {
      const topic = topics[i % topics.length];
      const answers = topic.words.map((word) => ({
        wordId: word.id,
        correct: Math.random() < skill - (HARD.includes(word.sk) ? 0.35 : 0),
      }));
      await saveResult(query, id, {
        topicId: topic.id, mode: MODES[i % MODES.length], answers, at: new Date(Date.now() - daysAgo * 86400000),
      });
    }
  }
  return { teacher, student };
}
