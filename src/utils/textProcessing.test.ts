import { describe, expect, it } from 'vitest';
import {
  computeTermCounts,
  normalizeText,
  preprocessText,
  tokenizeText,
} from './textProcessing';

describe('textProcessing', () => {
  it('lowercases text, strips possessives, and replaces punctuation with spaces', () => {
    expect(normalizeText("Zipf's Law & TF-IDF: How does it work?")).toBe(
      'zipf law tf idf how does it work',
    );
  });

  it('handles curly apostrophes in possessives', () => {
    expect(normalizeText('Heaps’ Law in IR')).toBe('heaps law in ir');
  });

  it('tokenizes normalized text and drops single-character fragments', () => {
    expect(tokenizeText('a tf idf b model')).toEqual(['tf', 'idf', 'model']);
  });

  it('removes common English stop words while retaining IR terms', () => {
    const result = preprocessText('What is the role of TF-IDF in XML Information Retrieval?');
    expect(result.filteredTokens).toEqual([
      'role',
      'tf',
      'idf',
      'xml',
      'information',
      'retrieval',
    ]);
    expect(result.removedStopWords).toContain('what');
    expect(result.removedStopWords).toContain('is');
    expect(result.removedStopWords).toContain('the');
    expect(result.removedStopWords).toContain('of');
    expect(result.removedStopWords).toContain('in');
  });

  it('handles empty, whitespace, and punctuation-only queries safely', () => {
    expect(preprocessText('').filteredTokens).toEqual([]);
    expect(preprocessText('   \t\n  ').filteredTokens).toEqual([]);
    expect(preprocessText('??? --- !!!').filteredTokens).toEqual([]);
  });

  it('handles stop-word-only queries safely', () => {
    const result = preprocessText('what is the and of to');
    expect(result.tokens.length).toBeGreaterThan(0);
    expect(result.filteredTokens).toEqual([]);
    expect(result.removedStopWords.length).toBe(result.tokens.length);
  });

  it('computes term frequency counts accurately', () => {
    const counts = computeTermCounts(['tfidf', 'vector', 'tfidf', 'cosine', 'vector', 'tfidf']);
    expect(counts.get('tfidf')).toBe(3);
    expect(counts.get('vector')).toBe(2);
    expect(counts.get('cosine')).toBe(1);
  });
});
