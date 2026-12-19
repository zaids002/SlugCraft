import { DEFAULT_STOP_WORDS } from './stopWords';

export function generateSlug(rawText, options = {}) {
  const {
    separator = '-',
    lowercase = true,
    removeStopWords = false,
    maxLength = 0,
    prefix = '',
    suffix = '',
    customStopWords = []
  } = options;

  if (!rawText || typeof rawText !== 'string') return '';

  let text = rawText.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (lowercase) text = text.toLowerCase();
  text = text.replace(/[^a-zA-Z0-9\s]+/g, ' ').trim();

  let words = text.split(/\s+/).filter(Boolean);

  if (removeStopWords) {
    const blocked = new Set([
      ...DEFAULT_STOP_WORDS,
      ...customStopWords.map((w) => w.toLowerCase().trim())
    ]);
    words = words.filter((word) => !blocked.has(word.toLowerCase()));
  }

  let slug = words.join(separator);

  if (maxLength > 0 && slug.length > maxLength) {
    const sliced = slug.slice(0, maxLength);
    const lastSep = sliced.lastIndexOf(separator);
    slug = lastSep > 0 ? sliced.slice(0, lastSep) : sliced;
  }

  const escapedSep = separator.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  slug = slug.replace(new RegExp(`^${escapedSep}+|${escapedSep}+$`, 'g'), '');

  return `${prefix}${slug}${suffix}`;
}

export function generateBatchSlugs(rawMultiline, options = {}) {
  const lines = rawMultiline
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const seen = new Map();
  const sep = options.separator || '-';

  return lines.map((line) => {
    const base = generateSlug(line, options);
    if (!base) return { input: line, slug: '' };

    const count = seen.get(base) || 0;
    seen.set(base, count + 1);

    return {
      input: line,
      slug: count === 0 ? base : `${base}${sep}${count + 1}`
    };
  });
}