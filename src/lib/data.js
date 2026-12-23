import { query } from './db';
import { KNOWN_BOX, starsFor } from './learning';

// Každý vidí vstavané témy, učiteľ aj svoje a žiak aj témy svojho učiteľa.
const VISIBLE = `(t.owner_id IS NULL OR t.owner_id = $1
  OR t.owner_id = (SELECT c.teacher_id FROM classes c JOIN users u ON u.class_id = c.id WHERE u.id = $1))`;

export async function listTopics(user) {
  const topics = await query(
    `SELECT t.id, t.title_sk, t.title_uk, t.color, t.owner_id, count(w.id)::int AS words,
       (array_agg(w.image ORDER BY w.position))[1:3] AS images
     FROM topics t JOIN words w ON w.topic_id = t.id WHERE ${VISIBLE}
     GROUP BY t.id ORDER BY t.owner_id NULLS LAST, t.position, t.id`,
    [user?.id ?? null]
  );
  const stars = user ? await starsByTopic(user.id) : {};
  return topics.map((topic) => ({ ...topic, stars: stars[topic.id] || {} }));
}

export async function getTopic(user, id) {
  if (!/^\d{1,9}$/.test(String(id))) return null;
  const [topic] = await query(
    `SELECT t.id, t.title_sk, t.title_uk, t.color, t.owner_id FROM topics t WHERE t.id = $2 AND ${VISIBLE}`,
    [user?.id ?? null, id]
  );
  if (!topic) return null;
  topic.words = await query(
    'SELECT id, sk, uk, syllables, image FROM words WHERE topic_id = $1 ORDER BY position, id', [topic.id]
  );
  topic.stars = user ? (await starsByTopic(user.id))[topic.id] || {} : {};
  return topic;
}

// Najlepší výsledok každej hry: { [topicId]: { najdi: 3, … } }
export async function starsByTopic(userId) {
  const rows = await query(
    `SELECT topic_id, mode, max(correct::float / total) AS best FROM results
     WHERE user_id = $1 AND topic_id IS NOT NULL GROUP BY topic_id, mode`,
    [userId]
  );
  const stars = {};
  for (const row of rows) (stars[row.topic_id] ||= {})[row.mode] = starsFor(row.best, 1);
  return stars;
}

export const dueWords = (userId, limit = 10) =>
  query(
    `SELECT w.id, w.sk, w.uk, w.syllables, w.image FROM word_progress p JOIN words w ON w.id = p.word_id
     WHERE p.user_id = $1 AND p.due_at <= now() ORDER BY p.box, p.due_at LIMIT $2`,
    [userId, limit]
  );

export async function studentSummary(userId) {
  const [[words], days] = await Promise.all([
    query(
      `SELECT count(*) FILTER (WHERE box >= ${KNOWN_BOX})::int AS known, count(*)::int AS seen,
         count(*) FILTER (WHERE due_at <= now())::int AS due FROM word_progress WHERE user_id = $1`,
      [userId]
    ),
    query('SELECT created_at FROM results WHERE user_id = $1', [userId]),
  ]);
  return { ...words, dates: days.map((row) => row.created_at) };
}

export const teacherClass = async (teacherId) =>
  (await query('SELECT id, name, code FROM classes WHERE teacher_id = $1', [teacherId]))[0];

export async function classStudents(classId) {
  const [students, days] = await Promise.all([
    query(
      `SELECT u.id, u.name, (SELECT count(*)::int FROM word_progress p WHERE p.user_id = u.id AND p.box >= ${KNOWN_BOX}) AS known
       FROM users u WHERE u.class_id = $1 AND u.role = 'student' ORDER BY u.name`,
      [classId]
    ),
    query(
      `SELECT r.user_id, r.created_at, r.total FROM results r JOIN users u ON u.id = r.user_id
       WHERE u.class_id = $1 AND r.created_at > now() - interval '15 days'`,
      [classId]
    ),
  ]);
  return students.map((student) => ({ ...student, practice: days.filter((d) => d.user_id === student.id) }));
}

// Slová s najväčším podielom chýb. Trojka v menovateli bráni, aby vyhralo slovo s jediným pokusom.
// where je pevný text z kódu, nie vstup používateľa.
const hardWords = (where, id, limit) =>
  query(
    `SELECT w.id, w.sk, w.uk, w.syllables, w.image, sum(p.mistakes)::int AS mistakes, sum(p.tries)::int AS tries
     FROM word_progress p JOIN words w ON w.id = p.word_id JOIN users u ON u.id = p.user_id
     WHERE ${where} GROUP BY w.id HAVING sum(p.mistakes) > 0
     ORDER BY sum(p.mistakes)::float / (sum(p.tries) + 3) DESC, w.id LIMIT ${limit}`,
    [id]
  );
export const classHardWords = (classId) => hardWords('u.class_id = $1', classId, 6);
export const studentHardWords = (userId) => hardWords('u.id = $1', userId, 8);

export const ownTopics = (teacherId) =>
  query(
    `SELECT t.id, t.title_sk, t.title_uk, t.color, count(w.id)::int AS words FROM topics t
     JOIN words w ON w.topic_id = t.id WHERE t.owner_id = $1 GROUP BY t.id ORDER BY t.id`,
    [teacherId]
  );
