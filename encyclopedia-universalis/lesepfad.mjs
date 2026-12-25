// Assemble a portable Markdown reading path directly from the booklets.
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const directory = new URL('./', import.meta.url);
const read = file => readFileSync(new URL(file, directory), 'utf8');
const anchor = name => name.toLowerCase().replaceAll(' ', '-');

export function readCards() {
  const index = read('README.md');
  const books = readdirSync(directory).filter(file =>
    file.endsWith('.md') && !['README.md', 'redaktion.md'].includes(file)
  );
  books.sort((a, b) => index.indexOf('](' + a + ')') - index.indexOf('](' + b + ')'));
  const cards = new Map();
  for (const book of books) {
    const [, ...sections] = read(book).split(/^## /m);
    if (!sections.length) throw Error('Leeres Heft: ' + book);
    for (const section of sections) {
      const title = section.split('\n')[0].trim();
      if (!/^[\p{L}\d]+(?: [\p{L}\d]+)*$/u.test(title)) throw Error('Ungültiger Titel: ' + title);
      const id = anchor(title);
      if (cards.has(id)) throw Error('Doppelte Karte: ' + title);
      const link = book + '#' + id;
      const before = section.match(/^\*\*Davor\*\* (.+)$/m)?.[1];
      if (!before) throw Error('Davor fehlt: ' + title);
      const needs = before === 'Einstieg' ? [] : before.split(' · ').map(item => {
        const match = item.match(/^\[[^\]]+\]\(([^)]+)\)$/);
        if (!match) throw Error('Ungültiger Verweis in ' + title + ': ' + item);
        return match[1];
      });
      cards.set(id, { id, title, link, needs, text: '## ' + section.trim() });
    }
  }
  for (const { link, needs } of cards.values()) {
    if (!index.includes('](' + link + ')')) throw Error('Fehlt im Inhaltsverzeichnis: ' + link);
    for (const ref of needs) {
      if (cards.get(ref.split('#')[1])?.link !== ref) throw Error(link + ' → ' + ref + ' fehlt');
    }
  }
  return cards;
}

export function readingPath(cards, goal = '') {
  const done = new Set();
  const active = new Set();
  function visit(id) {
    if (done.has(id)) return;
    if (active.has(id)) throw Error('Kreis im Lesepfad: ' + [...active, id].join(' → '));
    const card = cards.get(id);
    if (!card) throw Error('Unbekannte Karte: ' + id + '. Ziele: ' + [...cards.values()].map(c => c.title).join(', '));
    active.add(id);
    for (const ref of card.needs) visit(ref.split('#')[1]);
    active.delete(id);
    done.add(id);
  }
  if (goal) visit(anchor(goal));
  else for (const id of cards.keys()) visit(id);
  return [...done].map(id => cards.get(id));
}

export function render(path) {
  const repo = 'https://github.com/AlexanderR1991/Vera/blob/main/';
  const contents = path.map(c => '[' + c.title + '](#' + c.id + ')').join(' · ');
  const chapters = path.map(c => c.text
    .replace(/\]\([a-z0-9-]+\.md#/g, '](#')
    .replaceAll('](../', '](' + repo));
  return [
    '# Encyclopedia Universalis',
    'Vera · KI-Entwurf · Lernmodelle und eigene Beispiele. Fachliche Prüfung offen. ' +
      'Für Notfälle, Behandlung und technische Freigaben braucht es qualifizierte Hilfe.',
    contents, ...chapters,
    '[Vera · Quelle und Mitwirkende](' + repo + 'encyclopedia-universalis/README.md) · ' +
      '[Textlizenz CC BY-SA 4.0](' + repo + 'LICENSING.md)'
  ].join('\n\n') + '\n';
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    process.stdout.write(render(readingPath(readCards(), process.argv.slice(2).join(' ').trim())));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
