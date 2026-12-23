// Pravidlá učenia. Čisté funkcie bez databázy, aby sa dali ľahko testovať.
export const MODES = ['karty', 'najdi', 'poskladaj', 'povedz'];
export const SCORED_MODES = ['najdi', 'poskladaj', 'povedz'];
export const KNOWN_BOX = 3;

// Leitnerov systém: po koľkých dňoch sa má slovo z priečinka zopakovať.
export const REVIEW_DAYS = [0, 1, 2, 4, 8, 16];

export const nextBox = (box, correct) =>
  correct ? Math.min(box + 1, REVIEW_DAYS.length - 1) : 0;

export function starsFor(correct, total) {
  if (!total) return 0;
  const share = correct / total;
  if (share >= 0.9) return 3;
  return share >= 0.6 ? 2 : 1;
}

export function shuffle(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const clean = (text) => text.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N} ]/gu, '').trim();

// 1 znamená rovnaké slová, 0 úplne odlišné (Levenshteinova vzdialenosť).
export function similarity(expected, heard) {
  const a = clean(expected);
  const b = clean(heard);
  if (!a || !b) return 0;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return 1 - row[b.length] / Math.max(a.length, b.length);
}

const DIGITS = ['nula', 'jeden', 'dva', 'tri', 'štyri', 'päť', 'šesť', 'sedem', 'osem', 'deväť', 'desať'];

// Prehliadač vracia vetu aj čísla ako číslice, preto sa skúša celok aj jednotlivé slová.
export function saidCorrectly(expected, heard) {
  const text = heard.replace(/\d+/g, (number) => DIGITS[Number(number)] ?? number);
  return [text, ...text.split(/\s+/)].some((part) => similarity(expected, part) >= 0.7);
}

const TIME_ZONE = 'Europe/Bratislava';
export const dayKey = (date) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date(date));

export function lastDays(count, now = new Date()) {
  const noon = new Date(`${dayKey(now)}T12:00:00Z`);
  return Array.from({ length: count }, (_, i) => {
    const day = new Date(noon);
    day.setUTCDate(day.getUTCDate() - (count - 1 - i));
    return day.toISOString().slice(0, 10);
  });
}

// Počet dní po sebe. Dnešok ešte sériu neprerušuje.
export function streak(dates, now = new Date()) {
  const practised = new Set(dates.map(dayKey));
  const days = lastDays(400, now).reverse();
  let start = practised.has(days[0]) ? 0 : 1;
  let length = 0;
  while (practised.has(days[start + length])) length++;
  return length;
}
