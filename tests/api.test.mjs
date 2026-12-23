// Pred spustením treba npm run build. S premennou DATABASE_URL testy bežia na skutočnom PostgreSQL.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PORT = 3123;
const BASE = `http://localhost:${PORT}`;
const run = Date.now().toString(36);
const mail = (name) => `${name}-${run}@example.com`;
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'slovensky-'));
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
let server;

class Client {
  cookie = '';
  async call(method, url, body, headers = {}) {
    const form = body instanceof FormData;
    const response = await fetch(BASE + url, {
      method, redirect: 'manual',
      headers: { cookie: this.cookie, ...(body && !form && { 'Content-Type': 'application/json' }), ...headers },
      body: form ? body : body && JSON.stringify(body),
    });
    for (const cookie of response.headers.getSetCookie()) {
      if (cookie.startsWith('relacia=')) { this.cookie = cookie.split(';')[0]; this.setCookie = cookie; }
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    let json = null;
    try { json = JSON.parse(bytes); } catch {}
    return { status: response.status, json, text: bytes.toString(), headers: response.headers, bytes };
  }
}
const register = async (name, role, extra) => {
  const client = new Client();
  const response = await client.call('POST', '/api/vstup/registracia', { name, email: mail(name), password: 'heslo12345', role, ...extra });
  assert.equal(response.status, 200, response.text);
  return client;
};
const topicForm = (words, files = words.map(() => PNG), title = 'Škola') => {
  const form = new FormData();
  form.append('topic', JSON.stringify({ sk: title, uk: 'Школа', color: 'teal', words }));
  files.forEach((file, i) => file && form.append(`image-${i}`, new Blob([file]), 'obrazok.html'));
  return form;
};
const WORDS = [['stôl', 'стіл'], ['pero', 'ручка', 'pe-ro'], ['kniha', 'книга', 'kni-ha'], ['taška', 'сумка']].map(([sk, uk, syllables]) => ({ sk, uk, syllables }));
const wordIds = (html) => [...new Set([...html.matchAll(/\\"id\\":(\d+),\\"sk\\"/g)].map((match) => Number(match[1])))];

let teacher, otherTeacher, student, outsider, code, topicId, builtin;

before(async () => {
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(PORT)], {
    env: { ...process.env, DATA_DIR: dataDir }, stdio: ['ignore', 'ignore', 'inherit'],
  });
  for (let i = 0; i < 80; i++) {
    try { if ((await fetch(`${BASE}/temy`)).ok) break; } catch {}
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  teacher = await register('jana', 'teacher');
  otherTeacher = await register('peter', 'teacher');
  code = (await teacher.call('PATCH', '/api/trieda', { newCode: true })).json.code;
  student = await register('sofia', 'student', { code: code.toLowerCase() });
  outsider = await register('artem', 'student');
  topicId = (await teacher.call('POST', '/api/temy', topicForm(WORDS))).json.id;
  const home = await new Client().call('GET', '/temy');
  const id = Number(home.text.match(/\/temy\/(\d+)/)[1]);
  builtin = { id, words: wordIds((await student.call('GET', `/temy/${id}`)).text) };
  assert.equal(builtin.words.length, 10);
});
after(async () => {
  for (const client of [teacher, otherTeacher, student, outsider]) await client?.call('DELETE', '/api/ucet');
  server?.kill();
  await new Promise((resolve) => setTimeout(resolve, 500));
  fs.rmSync(dataDir, { recursive: true, force: true });
});

test('hosť vidí vstavané témy, ale nič neuloží', async () => {
  const guest = new Client();
  assert.equal((await guest.call('GET', `/temy/${builtin.id}/najdi`)).status, 200);
  assert.equal((await guest.call('POST', '/api/vysledky', { topicId: builtin.id, mode: 'najdi', answers: [] })).status, 401);
  for (const url of ['/ucitel', '/ucet', '/opakovanie']) assert.equal((await guest.call('GET', url)).status, 307, url);
});

test('cookie relácie je httpOnly a heslo sa nikde nevracia', async () => {
  assert.match(student.setCookie, /HttpOnly/i);
  assert.match(student.setCookie, /SameSite=lax/i);
  assert.doesNotMatch((await student.call('GET', '/ucet')).text, /\$2[aby]\$/);
});

test('prihlásenie neprezradí, či účet existuje, a po 10 chybách sa zamkne', async () => {
  const client = new Client();
  const wrong = await client.call('POST', '/api/vstup/prihlasenie', { email: mail('peter'), password: 'zle' });
  const unknown = await client.call('POST', '/api/vstup/prihlasenie', { email: mail('nikto'), password: 'zle' });
  assert.deepEqual([wrong.status, wrong.json], [401, unknown.json]);
  assert.equal((await client.call('POST', '/api/vstup/prihlasenie', { email: mail('PETER').toUpperCase(), password: 'heslo12345' })).status, 200);
  for (let i = 0; i < 9; i++) await client.call('POST', '/api/vstup/prihlasenie', { email: mail('nikto'), password: 'zle' });
  assert.equal((await client.call('POST', '/api/vstup/prihlasenie', { email: mail('nikto'), password: 'zle' })).status, 429);
});

test('odhlásená relácia prestane platiť aj na serveri', async () => {
  const client = new Client();
  await client.call('POST', '/api/vstup/prihlasenie', { email: mail('artem'), password: 'heslo12345' });
  const cookie = client.cookie;
  await client.call('POST', '/api/vstup/odhlasenie');
  client.cookie = cookie;
  assert.equal((await client.call('GET', '/ucet')).status, 307);
});

test('požiadavka z cudzej stránky sa odmietne', async () => {
  const response = await student.call('DELETE', '/api/trieda', undefined, { origin: 'https://utocnik.example' });
  assert.equal(response.status, 403);
});

test('duplicitný email, krátke heslo a zlý kód triedy', async () => {
  const client = new Client();
  const base = { name: 'X', email: mail('novy'), password: 'heslo12345', role: 'student' };
  const status = async (change) => (await client.call('POST', '/api/vstup/registracia', { ...base, ...change })).status;
  assert.equal(await status({ email: mail('sofia') }), 409);
  assert.equal(await status({ password: 'kratke' }), 400);
  assert.equal(await status({ code: 'ZZZZZZ' }), 404);
  assert.equal(await status({ role: 'admin' }), 400);
});

test('tému učiteľa vidí iba jeho trieda', async () => {
  for (const [client, status] of [[teacher, 200], [student, 200], [outsider, 404], [otherTeacher, 404], [new Client(), 404]]) {
    assert.equal((await client.call('GET', `/temy/${topicId}`)).status, status);
  }
});

test('cudziu tému nemožno upraviť ani zmazať', async () => {
  assert.equal((await otherTeacher.call('PUT', `/api/temy/${topicId}`, topicForm(WORDS))).status, 404);
  assert.equal((await otherTeacher.call('DELETE', `/api/temy/${topicId}`)).status, 404);
  assert.equal((await teacher.call('DELETE', `/api/temy/${builtin.id}`)).status, 404);
  assert.equal((await student.call('POST', '/api/temy', topicForm(WORDS))).status, 403);
});

test('nahrať sa dá iba obrázok a téma musí byť úplná', async () => {
  const post = async (...args) => (await teacher.call('POST', '/api/temy', topicForm(...args))).json.error;
  assert.equal(await post(WORDS, [Buffer.from('<script>alert(1)</script>'), PNG, PNG, PNG]), 'err.imageType');
  assert.equal(await post(WORDS, [Buffer.concat([PNG, Buffer.alloc(2 * 1024 * 1024)]), PNG, PNG, PNG]), 'err.imageSize');
  assert.equal(await post(WORDS, [PNG, PNG, PNG, null]), 'err.wordFields');
  assert.equal(await post(WORDS.slice(0, 3)), 'err.words');
  assert.equal(await post([{ ...WORDS[0], syllables: 'mač-ka' }, ...WORDS.slice(1)]), 'err.syllables');
});

test('nahraný obrázok sa vráti nezmenený a s bezpečným typom', async () => {
  const src = (await student.call('GET', `/temy/${topicId}`)).text.match(/\/api\/obrazky\/[\w-]+/)[0];
  const image = await student.call('GET', src);
  assert.equal(image.headers.get('content-type'), 'image/png');
  assert.equal(image.headers.get('x-content-type-options'), 'nosniff');
  assert.deepEqual(image.bytes, PNG);
});

test('výsledok sa uloží a učiteľ ho uvidí', async () => {
  const answers = builtin.words.map((wordId, i) => ({ wordId, correct: i > 0 }));
  const saved = await student.call('POST', '/api/vysledky', { topicId: builtin.id, mode: 'najdi', answers });
  assert.deepEqual(saved.json, { correct: 9, total: 10 });
  const page = (await teacher.call('GET', '/ucitel')).text;
  assert.match(page, /class="mark">10</);
  const studentId = page.match(/\/ucitel\/ziak\/(\d+)/)[1];
  assert.equal((await teacher.call('GET', `/ucitel/ziak/${studentId}`)).status, 200);
  assert.equal((await otherTeacher.call('GET', `/ucitel/ziak/${studentId}`)).status, 404);
  assert.equal((await otherTeacher.call('DELETE', `/api/trieda/ziaci/${studentId}`)).status, 404);
});

test('pomýlené slovo hneď čaká v opakovaní', async () => {
  const page = await student.call('GET', '/opakovanie');
  assert.ok(wordIds(page.text).includes(builtin.words[0]));
  const saved = await student.call('POST', '/api/vysledky', { topicId: null, mode: 'najdi', answers: [{ wordId: builtin.words[0], correct: true }] });
  assert.equal(saved.status, 200);
});

test('podvrhnuté výsledky sa odmietnu', async () => {
  const send = async (body) => (await student.call('POST', '/api/vysledky', { topicId: builtin.id, mode: 'najdi', ...body })).status;
  const [a, b] = builtin.words;
  assert.equal(await send({ answers: [] }), 400);
  assert.equal(await send({ answers: [{ wordId: 999999, correct: true }] }), 400);
  assert.equal(await send({ answers: [{ wordId: a, correct: true }, { wordId: a, correct: true }] }), 400);
  assert.equal(await send({ answers: [{ wordId: b, correct: 'ano' }] }), 400);
  assert.equal(await send({ mode: 'hack', answers: [{ wordId: a, correct: true }] }), 400);
  assert.equal((await outsider.call('POST', '/api/vysledky', { topicId, mode: 'najdi', answers: [{ wordId: a, correct: true }] })).status, 400);
});

test('úprava témy zachová slová aj ich obrázky', async () => {
  const ids = wordIds((await student.call('GET', `/temy/${topicId}`)).text);
  const words = WORDS.map((word, i) => ({ ...word, id: ids[i] }));
  words[1] = { ...words[1], uk: 'перо' };
  const files = [null, null, null, null];
  assert.equal((await teacher.call('PUT', `/api/temy/${topicId}`, topicForm(words, files))).status, 200);
  const page = (await student.call('GET', `/temy/${topicId}`)).text;
  assert.deepEqual(wordIds(page), ids);
  assert.match(page, /перо/);
  const src = page.match(/\/api\/obrazky\/[\w-]+/)[0];
  assert.equal((await student.call('GET', src)).status, 200);
});

test('ukážková trieda je pre každého návštevníka vlastná', async () => {
  const [a, b] = [new Client(), new Client()];
  for (const client of [a, b]) assert.equal((await client.call('POST', '/api/vstup/ukazka', { role: 'teacher' })).status, 200);
  const link = /\/ucitel\/ziak\/(\d+)/;
  const [pageA, pageB] = [(await a.call('GET', '/ucitel')).text, (await b.call('GET', '/ucitel')).text];
  assert.match(pageA, /Sofia/);
  assert.notEqual(pageA.match(link)[1], pageB.match(link)[1]);
});

test('zmazanie účtu odhlási a zmaže údaje', async () => {
  const client = await register('docasny', 'student');
  assert.equal((await client.call('DELETE', '/api/ucet')).status, 200);
  assert.equal((await new Client().call('POST', '/api/vstup/prihlasenie', { email: mail('docasny'), password: 'heslo12345' })).status, 401);
});
