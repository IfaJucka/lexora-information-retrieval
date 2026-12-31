import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { KnowledgeRecord } from '../types/retrieval';
import {
  buildTFIDFIndex,
  computeCosineSimilarity,
  computeDotProduct,
  computeInverseDocumentFrequency,
  computeTermFrequency,
  computeVectorMagnitude,
} from './tfidfEngine';
import { parseKnowledgeXML } from './xmlParser';

const TOY_CORPUS: KnowledgeRecord[] = [
  {
    id: 'D1',
    question: 'PageRank algorithm',
    answer: 'PageRank measures hyperlink authority graph damping',
    category: 'Web Search',
    keywords: ['pagerank', 'authority'],
    rawKeywords: 'pagerank, authority',
  },
  {
    id: 'D2',
    question: 'Suffix array structure',
    answer: 'Suffix array stores sorted lexicographical indices',
    category: 'Data Structures',
    keywords: ['suffix', 'array'],
    rawKeywords: 'suffix, array',
  },
  {
    id: 'D3',
    question: 'Precision and Recall evaluation',
    answer: 'Precision measures exactness while recall measures completeness',
    category: 'Evaluation',
    keywords: ['precision', 'recall'],
    rawKeywords: 'precision, recall',
  },
];

describe('tfidfEngine math primitives', () => {
  it('computes normalized term frequency accurately', () => {
    expect(computeTermFrequency(2, 8)).toBeCloseTo(0.25, 8);
    expect(computeTermFrequency(0, 8)).toBe(0);
    expect(computeTermFrequency(2, 0)).toBe(0);
  });

  it('computes inverse document frequency as log(N / DF(t))', () => {
    expect(computeInverseDocumentFrequency(10, 2)).toBeCloseTo(Math.log(5), 8);
    // Term in every document has IDF = log(1) = 0
    expect(computeInverseDocumentFrequency(5, 5)).toBeCloseTo(0, 8);
    // Safe zero guards
    expect(computeInverseDocumentFrequency(5, 0)).toBe(0);
    expect(computeInverseDocumentFrequency(0, 2)).toBe(0);
  });

  it('computes dot product, vector magnitude, and cosine similarity accurately', () => {
    const a = new Map([
      ['alpha', 3],
      ['beta', 4],
    ]);
    const b = new Map([
      ['alpha', 3],
      ['beta', 4],
    ]);
    const orthogonal = new Map([['gamma', 5]]);
    const empty = new Map<string, number>();

    expect(computeDotProduct(a, b)).toBe(25);
    expect(computeVectorMagnitude(a)).toBeCloseTo(5, 8);
    expect(computeCosineSimilarity(a, b)).toBeCloseTo(1, 8);
    expect(computeCosineSimilarity(a, orthogonal)).toBe(0);
    // Zero-magnitude safety
    expect(computeCosineSimilarity(a, empty)).toBe(0);
    expect(computeCosineSimilarity(empty, empty)).toBe(0);
  });
});

describe('TFIDFIndex retrieval and ranking', () => {
  it('uses consistent IDF across corpus and query and ranks matching document first', () => {
    const index = buildTFIDFIndex(TOY_CORPUS);

    // "pagerank" occurs only in D1 => DF=1, IDF=log(3/1)
    expect(index.getDf('pagerank')).toBe(1);
    expect(index.getIdf('pagerank')).toBeCloseTo(Math.log(3), 8);

    const response = index.search('PageRank authority', { minThreshold: 0.01 });
    expect(response.results.length).toBe(1);
    expect(response.results[0].record.id).toBe('D1');
    expect(response.results[0].rank).toBe(1);
    expect(response.results[0].cosineSimilarity).toBeGreaterThan(0);
    expect(response.results[0].cosineSimilarity).toBeLessThanOrEqual(1);
    expect(response.results[0].matchedTerms).toContain('pagerank');
    expect(response.results[0].matchedTerms).toContain('authority');
  });

  it('returns empty results for blank, stop-word-only, and out-of-vocabulary queries', () => {
    const index = buildTFIDFIndex(TOY_CORPUS);
    expect(index.search('').results).toEqual([]);
    expect(index.search('the and of is').results).toEqual([]);
    const oov = index.search('quantum banana spaceship');
    expect(oov.results).toEqual([]);
    expect(oov.queryMagnitude).toBe(0);
    expect(oov.outOfVocabularyTerms).toEqual(['quantum', 'banana', 'spaceship']);
  });

  it('filters out results below the configurable minimum similarity threshold', () => {
    const index = buildTFIDFIndex(TOY_CORPUS);
    const lowThreshold = index.search('precision recall exactness', { minThreshold: 0.01 });
    const strictThreshold = index.search('precision recall exactness', { minThreshold: 0.99 });

    expect(lowThreshold.results.length).toBe(1);
    expect(strictThreshold.results.length).toBe(0);
    expect(strictThreshold.nonZeroCandidates).toBe(1);
  });

  it('ranks results accurately across the real Lexora XML knowledge base', () => {
    const xmlPath = resolve(process.cwd(), 'public/data/knowledge.xml');
    const xmlText = readFileSync(xmlPath, 'utf-8');
    const parsed = parseKnowledgeXML(xmlText);
    const index = buildTFIDFIndex(parsed.records);

    const tfidfQuery = index.search('How does TF-IDF calculate term importance?');
    expect(tfidfQuery.results.length).toBeGreaterThan(0);
    expect(tfidfQuery.results[0].record.id).toBe('IR-011');

    const cosineQuery = index.search('cosine similarity vector angle');
    expect(cosineQuery.results[0].record.id).toBe('IR-012');

    const pagerankQuery = index.search('PageRank random surfer damping factor');
    expect(pagerankQuery.results[0].record.id).toBe('IR-018');

    const suffixQuery = index.search('suffix array lexicographical LCP');
    expect(suffixQuery.results[0].record.id).toBe('IR-021');

    // Verify all five newly added records (IR-029 to IR-033) are indexed and retrieved first
    const relevanceFeedbackQuery = index.search('Relevance Feedback user feedback query modification');
    expect(relevanceFeedbackQuery.results[0].record.id).toBe('IR-029');
    expect(relevanceFeedbackQuery.results[0].cosineSimilarity).toBeGreaterThan(0);

    const positionalIndexQuery = index.search('Positional Index term position proximity search');
    expect(positionalIndexQuery.results[0].record.id).toBe('IR-030');
    expect(positionalIndexQuery.results[0].cosineSimilarity).toBeGreaterThan(0);

    const queryExpansionQuery = index.search('Query Expansion synonyms thesaurus alternative words');
    expect(queryExpansionQuery.results[0].record.id).toBe('IR-031');
    expect(queryExpansionQuery.results[0].cosineSimilarity).toBeGreaterThan(0);

    const ndcgQuery = index.search('Normalized Discounted Cumulative Gain NDCG DCG ideal ranking');
    expect(ndcgQuery.results[0].record.id).toBe('IR-032');
    expect(ndcgQuery.results[0].cosineSimilarity).toBeGreaterThan(0);

    const federatedQuery = index.search('Federated Information Retrieval distributed sources result merging');
    expect(federatedQuery.results[0].record.id).toBe('IR-033');
    expect(federatedQuery.results[0].cosineSimilarity).toBeGreaterThan(0);

    // Verify strictly non-increasing rank order
    for (let i = 1; i < tfidfQuery.results.length; i += 1) {
      expect(tfidfQuery.results[i - 1].cosineSimilarity).toBeGreaterThanOrEqual(
        tfidfQuery.results[i].cosineSimilarity,
      );
      expect(tfidfQuery.results[i].rank).toBe(i + 1);
    }

    // Irrelevant query must yield zero results
    const unrelated = index.search('chocolate cake baking oven temperature');
    expect(unrelated.results).toEqual([]);
  });
});
