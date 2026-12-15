/**
 * Search strategy
 * ---------------
 * Each searchable document stores a `searchTokens` array of lower-cased words
 * (name parts, email, hospital, …) backed by a multikey index. A query such as
 * "jo car" becomes `{ searchTokens: { $all: [/^jo/, /^car/] } }`: anchored,
 * case-sensitive prefix regexes are turned into index range scans, so search
 * stays fast as collections grow — unlike an un-anchored `/term/i` regex, which
 * must scan every document.
 */

const MAX_TERMS = 5;

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function tokenize(...values) {
  const tokens = new Set();
  for (const value of values) {
    if (!value) continue;
    const text = String(value).toLowerCase().trim();
    for (const word of text.split(/[^\p{L}\p{N}@.+_-]+/u)) {
      if (!word) continue;
      tokens.add(word);
      // Also index the pieces of compound words (emails, hyphenated names, phone numbers).
      for (const part of word.split(/[@.+_-]+/)) if (part) tokens.add(part);
    }
  }
  return [...tokens];
}

export function buildSearchFilter(query) {
  const terms = tokenize(query)
    .sort((a, b) => b.length - a.length)
    .slice(0, MAX_TERMS);
  if (!terms.length) return {};
  return { searchTokens: { $all: terms.map((t) => new RegExp(`^${escapeRegex(t)}`)) } };
}
