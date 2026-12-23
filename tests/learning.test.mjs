import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextBox, saidCorrectly, shuffle, similarity, starsFor, streak } from '../src/lib/learning.js';

test('hviezdičky podľa podielu správnych odpovedí', () => {
  assert.deepEqual([[10, 10], [9, 10], [8, 10], [6, 10], [5, 10], [0, 10], [0, 0]].map((x) => starsFor(...x)), [3, 3, 2, 2, 1, 1, 0]);
});
test('správna odpoveď posúva slovo ďalej, chyba na začiatok', () => {
  assert.deepEqual([nextBox(0, true), nextBox(5, true), nextBox(4, false)], [1, 5, 0]);
});
test('výslovnosť: drobná odchýlka prejde, iné slovo nie', () => {
  assert.equal(similarity('mačka', 'Mačka.'), 1);
  assert.ok(saidCorrectly('mačka', 'to je mačka'));
  assert.ok(saidCorrectly('nákladné auto', 'nákladné auto'));
  assert.ok(saidCorrectly('sedem', '7'));
  assert.ok(!saidCorrectly('pes', 'les je tu'.replace('les', 'dom')));
  assert.ok(!saidCorrectly('mačka', 'slon'));
  assert.ok(!saidCorrectly('mačka', ''));
});
test('miešanie nestratí žiadne slovo', () => {
  assert.deepEqual(shuffle([1, 2, 3, 4, 5]).sort(), [1, 2, 3, 4, 5]);
});
test('séria dní sa počíta podľa bratislavského času', () => {
  const now = new Date('2026-03-10T08:00:00Z');
  assert.equal(streak(['2026-03-10T07:00:00Z', '2026-03-09T10:00:00Z', '2026-03-08T10:00:00Z', '2026-03-06T10:00:00Z'], now), 3);
  assert.equal(streak(['2026-03-09T10:00:00Z'], now), 1);
  assert.equal(streak(['2026-03-07T10:00:00Z'], now), 0);
  assert.equal(streak(['2026-03-09T23:30:00Z'], now), 1);
});
