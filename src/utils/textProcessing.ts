import type { PreprocessedText } from '../types/retrieval';
import { STOP_WORDS } from './stopWords';

/**
 * Normalizes raw text by lowercasing, removing possessive suffixes, replacing
 * punctuation and symbols with whitespace, and collapsing repeated spaces.
 *
 * Hyphens and slashes are converted to spaces so compound IR terms like
 * "TF-IDF" and "precision-recall" decompose into searchable tokens ("tf", "idf").
 */
export function normalizeText(input: string): string {
  if (!input || typeof input !== 'string') {
    return '';
  }

  return input
    .toLowerCase()
    // Strip possessive suffixes so "Zipf's" becomes "zipf" rather than "zipf s"
    .replace(/['’]s\b/g, '')
    // Replace non-alphanumeric characters (punctuation, dashes, math symbols) with spaces
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Splits normalized text into individual alphanumeric tokens.
 * Tokens shorter than 2 characters are discarded to remove stray fragments.
 */
export function tokenizeText(normalized: string): string[] {
  if (!normalized) {
    return [];
  }

  return normalized
    .split(/\s+/)
    .filter((token) => token.length > 1);
}

/**
 * Runs the complete preprocessing pipeline used identically for both XML
 * documents and user search queries:
 *   1. Lowercase & punctuation stripping (normalization)
 *   2. Tokenization
 *   3. English stop-word removal
 */
export function preprocessText(input: string): PreprocessedText {
  const raw = typeof input === 'string' ? input : '';
  const normalized = normalizeText(raw);
  const tokens = tokenizeText(normalized);

  const filteredTokens: string[] = [];
  const removedStopWords: string[] = [];

  for (const token of tokens) {
    if (STOP_WORDS.has(token)) {
      removedStopWords.push(token);
    } else {
      filteredTokens.push(token);
    }
  }

  return {
    raw,
    normalized,
    tokens,
    filteredTokens,
    removedStopWords,
  };
}

/**
 * Computes raw term frequency counts for a list of tokens.
 */
export function computeTermCounts(tokens: string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const token of tokens) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  return counts;
}
