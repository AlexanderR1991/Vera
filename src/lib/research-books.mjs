// One copy per registration. The stock stays fixed across all revisions.
export const registrations = Object.freeze([96, 103, 98]);

function count(value) {
  if (!Number.isSafeInteger(value) || value < 0) throw new RangeError('Expected a non-negative integer.');
  return value;
}

// Count distinct stock levels where the answer changes at least once.
export function revisionCounts(history) {
  if (!Array.isArray(history) || !history.length) throw new RangeError('A history needs at least one version.');
  let low = count(history[0]), high = low;
  for (const n of history) {
    low = Math.min(low, count(n));
    high = Math.max(high, n);
  }
  const changed = high - low;
  const visible = Math.abs(history.at(-1) - history[0]);
  return { changed, visible, hidden: changed - visible };
}

export function bookTrial(stock, lang) {
  count(stock);
  const t = (de, en) => lang === 'de' ? de : en;
  const editions = registrations.map(n => {
    const rest = stock - n;
    const balance = rest === 0 ? t('Geht auf', 'Exact fit')
      : rest > 0 ? t(`${rest} übrig`, `${rest} left`)
      : t(`${-rest} ${rest === -1 ? 'fehlt' : 'fehlen'}`, `${-rest} short`);
    return { n, enough: rest >= 0, answer: rest >= 0 ? t('Ja', 'Yes') : t('Nein', 'No'), balance };
  });
  const [first, middle, last] = editions;
  const finding = first.enough !== last.enough
    ? t('Schon der Vergleich von erster und letzter Liste zeigt den Wechsel.',
      'Comparing just the first and last lists reveals the change.')
    : first.enough !== middle.enough
      ? t('Wer nur die erste und letzte Liste vergleicht, übersieht den Engpass in der Mitte.',
        'Comparing only the first and last lists hides the shortage in the middle.')
      : first.enough
        ? t('Die Bücher reichen in allen drei Fassungen.', 'There are enough books in every version.')
        : t('In allen drei Fassungen fehlen Bücher.', 'Every version shows a shortage.');
  return { editions, finding, label: t(`${stock} Bücher`, `${stock} books`) };
}

// Shared linear scale for both the plotted counts and the moving stock line.
export const bookY = n => 12 + (105 - n) * 12;
