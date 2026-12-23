import path from 'node:path';
import { BUILTIN_TOPICS } from './content';
import { SCHEMA } from './schema';

// S premennou DATABASE_URL sa použije PostgreSQL server.
// Bez nej beží PGlite: ten istý PostgreSQL priamo v aplikácii, bez inštalácie.
async function connect() {
  if (process.env.DATABASE_URL) {
    const { default: pg } = await import('pg');
    const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
    return {
      exec: (sql) => pool.query(sql),
      query: async (sql, params) => (await pool.query(sql, params)).rows,
      async transaction(work) {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          const result = await work(async (sql, params) => (await client.query(sql, params)).rows);
          await client.query('COMMIT');
          return result;
        } catch (error) {
          await client.query('ROLLBACK');
          throw error;
        } finally {
          client.release();
        }
      },
    };
  }

  const { PGlite } = await import('@electric-sql/pglite');
  const fs = await import('node:fs/promises');
  const directory = process.env.DATA_DIR || path.join(process.cwd(), 'data', 'pg');
  await fs.mkdir(directory, { recursive: true });
  const lite = await PGlite.create(directory);
  return {
    exec: (sql) => lite.exec(sql),
    query: async (sql, params) => (await lite.query(sql, params)).rows,
    transaction: (work) =>
      lite.transaction((tx) => work(async (sql, params) => (await tx.query(sql, params)).rows)),
  };
}

async function open() {
  const db = await connect();
  await db.exec(SCHEMA);
  await db.transaction(async (query) => {
    for (const [position, topic] of BUILTIN_TOPICS.entries()) {
      const [created] = await query(
        `INSERT INTO topics (slug, title_sk, title_uk, color, position) VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (slug) DO NOTHING RETURNING id`,
        [topic.slug, topic.sk, topic.uk, topic.color, position]
      );
      if (created) await insertWords(query, created.id, topic.words);
    }
  });
  return db;
}

export async function insertWords(query, topicId, words) {
  for (const [position, word] of words.entries()) {
    await query(
      'INSERT INTO words (topic_id, sk, uk, syllables, image, position) VALUES ($1, $2, $3, $4, $5, $6)',
      [topicId, word.sk, word.uk, word.syllables, word.image, position]
    );
  }
}

function database() {
  globalThis.__db ??= open().catch((error) => {
    globalThis.__db = undefined;
    throw error;
  });
  return globalThis.__db;
}

export const query = async (sql, params) => (await database()).query(sql, params);
export const transaction = async (work) => (await database()).transaction(work);
