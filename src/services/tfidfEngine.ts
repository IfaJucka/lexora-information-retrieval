import type {
  CorpusStatistics,
  KnowledgeRecord,
  SearchOptions,
  SearchResponse,
  SearchResult,
  TermWeightDetail,
} from '../types/retrieval';
import { computeTermCounts, preprocessText } from '../utils/textProcessing';

/**
 * Internal representation of a preprocessed document inside the TF-IDF index.
 */
interface IndexedDocument {
  record: KnowledgeRecord;
  tokenCount: number;
  termCounts: Map<string, number>;
  tf: Map<string, number>;
  /** Sparse TF-IDF vector: maps vocabulary term -> TF-IDF weight */
  vector: Map<string, number>;
  /** Precomputed Euclidean norm ||d|| = sqrt(sum(w_i^2)) */
  magnitude: number;
}

/**
 * Computes the Euclidean magnitude (L2 norm) of a sparse term vector.
 * Returns 0 for an empty or all-zero vector.
 */
export function computeVectorMagnitude(vector: ReadonlyMap<string, number>): number {
  let sumOfSquares = 0;
  for (const weight of vector.values()) {
    sumOfSquares += weight * weight;
  }
  return Math.sqrt(sumOfSquares);
}

/**
 * Computes the dot product (A · B) between two sparse term vectors.
 * Iterates over the smaller vector for efficiency.
 */
export function computeDotProduct(
  vecA: ReadonlyMap<string, number>,
  vecB: ReadonlyMap<string, number>,
): number {
  const [smaller, larger] = vecA.size <= vecB.size ? [vecA, vecB] : [vecB, vecA];
  let dot = 0;
  for (const [term, weightA] of smaller.entries()) {
    const weightB = larger.get(term);
    if (weightB !== undefined) {
      dot += weightA * weightB;
    }
  }
  return dot;
}

/**
 * Computes Cosine Similarity between two sparse vectors:
 *   Cosine Similarity(A, B) = (A · B) / (||A|| × ||B||)
 *
 * Safely returns 0 if either vector has zero magnitude.
 */
export function computeCosineSimilarity(
  vecA: ReadonlyMap<string, number>,
  vecB: ReadonlyMap<string, number>,
  magA?: number,
  magB?: number,
): number {
  const normA = magA ?? computeVectorMagnitude(vecA);
  const normB = magB ?? computeVectorMagnitude(vecB);

  if (normA === 0 || normB === 0) {
    return 0;
  }

  const rawSimilarity = computeDotProduct(vecA, vecB) / (normA * normB);
  // Guard against floating-point drift slightly above 1.0 or below 0.0
  return Math.min(1, Math.max(0, rawSimilarity));
}

/**
 * Calculates Term Frequency (normalized by document length):
 *   TF(t, d) = count(t, d) / totalTokens(d)
 */
export function computeTermFrequency(
  termCount: number,
  totalTokens: number,
): number {
  if (totalTokens <= 0 || termCount <= 0) {
    return 0;
  }
  return termCount / totalTokens;
}

/**
 * Calculates Inverse Document Frequency using natural logarithm:
 *   IDF(t) = log(N / DF(t))
 *
 * Returns 0 if the term does not occur in any document (DF = 0) or if
 * the corpus is empty (N = 0). If a term appears in every document
 * (DF = N), log(1) naturally evaluates to 0.
 */
export function computeInverseDocumentFrequency(
  totalDocuments: number,
  documentFrequency: number,
): number {
  if (totalDocuments <= 0 || documentFrequency <= 0) {
    return 0;
  }
  return Math.log(totalDocuments / documentFrequency);
}

/**
 * Builds searchable text for a knowledge record using its question, answer,
 * and keywords as required by the retrieval specification.
 */
function buildSearchableText(record: KnowledgeRecord): string {
  return `${record.question} ${record.answer} ${record.keywords.join(' ')}`;
}

/**
 * Vector Space Model retrieval engine powered by TF-IDF weighting and
 * Cosine Similarity ranking.
 *
 * The exact same preprocessing pipeline, vocabulary, and IDF statistics are
 * shared across indexed documents and incoming user queries.
 */
export class TFIDFIndex {
  public readonly totalDocuments: number;
  public readonly vocabulary: ReadonlySet<string>;
  public readonly documentFrequency: ReadonlyMap<string, number>;
  public readonly idf: ReadonlyMap<string, number>;

  private readonly documents: IndexedDocument[];
  private readonly stats: CorpusStatistics;

  constructor(records: KnowledgeRecord[]) {
    this.totalDocuments = records.length;

    const dfMap = new Map<string, number>();
    const vocab = new Set<string>();
    const tempDocs: Array<{
      record: KnowledgeRecord;
      tokenCount: number;
      termCounts: Map<string, number>;
      tf: Map<string, number>;
    }> = [];

    let totalTokensAcrossCorpus = 0;
    const categoryCounts = new Map<string, number>();

    // Pass 1: Preprocess each document, compute TF and collect document frequencies (DF)
    for (const record of records) {
      const preprocessed = preprocessText(buildSearchableText(record));
      const tokens = preprocessed.filteredTokens;
      const termCounts = computeTermCounts(tokens);
      const tf = new Map<string, number>();

      totalTokensAcrossCorpus += tokens.length;
      categoryCounts.set(record.category, (categoryCounts.get(record.category) ?? 0) + 1);

      for (const [term, count] of termCounts.entries()) {
        vocab.add(term);
        dfMap.set(term, (dfMap.get(term) ?? 0) + 1);
        tf.set(term, computeTermFrequency(count, tokens.length));
      }

      tempDocs.push({
        record,
        tokenCount: tokens.length,
        termCounts,
        tf,
      });
    }

    // Pass 2: Compute IDF(t) = log(N / DF(t)) for every term in the shared vocabulary
    const idfMap = new Map<string, number>();
    for (const term of vocab) {
      const df = dfMap.get(term) ?? 0;
      idfMap.set(term, computeInverseDocumentFrequency(this.totalDocuments, df));
    }

    // Pass 3: Generate TF-IDF(t, d) = TF(t, d) * IDF(t) vectors and magnitudes
    const indexedDocs: IndexedDocument[] = tempDocs.map((doc) => {
      const vector = new Map<string, number>();
      for (const [term, tfValue] of doc.tf.entries()) {
        const idfValue = idfMap.get(term) ?? 0;
        const weight = tfValue * idfValue;
        if (weight > 0) {
          vector.set(term, weight);
        }
      }

      return {
        record: doc.record,
        tokenCount: doc.tokenCount,
        termCounts: doc.termCounts,
        tf: doc.tf,
        vector,
        magnitude: computeVectorMagnitude(vector),
      };
    });

    this.vocabulary = vocab;
    this.documentFrequency = dfMap;
    this.idf = idfMap;
    this.documents = indexedDocs;

    const categories = Array.from(categoryCounts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

    this.stats = {
      totalDocuments: this.totalDocuments,
      vocabularySize: vocab.size,
      totalTokens: totalTokensAcrossCorpus,
      averageDocumentLength:
        this.totalDocuments > 0 ? totalTokensAcrossCorpus / this.totalDocuments : 0,
      categories,
    };
  }

  public getCorpusStatistics(): CorpusStatistics {
    return this.stats;
  }

  /**
   * Returns corpus IDF lookup for a single normalized term (0 if unseen).
   */
  public getIdf(term: string): number {
    return this.idf.get(term) ?? 0;
  }

  /**
   * Returns document frequency (DF) for a single normalized term (0 if unseen).
   */
  public getDf(term: string): number {
    return this.documentFrequency.get(term) ?? 0;
  }

  /**
   * Searches the indexed corpus using TF-IDF vectors and Cosine Similarity.
   * Zero-similarity records are always excluded; results below `minThreshold`
   * are filtered out.
   */
  public search(query: string, options: SearchOptions = {}): SearchResponse {
    const startTime =
      typeof performance !== 'undefined' ? performance.now() : Date.now();

    const thresholdApplied = Math.min(1, Math.max(0, options.minThreshold ?? 0.01));
    const preprocessedQuery = preprocessText(query);
    const queryTokens = preprocessedQuery.filteredTokens;
    const queryTermCounts = computeTermCounts(queryTokens);

    // Build the query TF-IDF vector using the exact same vocabulary and IDF table
    const queryVector = new Map<string, number>();
    const queryTfMap = new Map<string, number>();
    const inVocabularyTerms: string[] = [];
    const outOfVocabularyTerms: string[] = [];

    for (const [term, count] of queryTermCounts.entries()) {
      const idfValue = this.idf.get(term);
      if (idfValue === undefined) {
        outOfVocabularyTerms.push(term);
        continue;
      }

      const tfValue = computeTermFrequency(count, queryTokens.length);
      queryTfMap.set(term, tfValue);
      inVocabularyTerms.push(term);

      const weight = tfValue * idfValue;
      if (weight > 0) {
        queryVector.set(term, weight);
      }
    }

    const queryMagnitude = computeVectorMagnitude(queryVector);

    // Safely return empty results for blank, stop-word-only, or zero-magnitude queries
    if (queryMagnitude === 0 || this.totalDocuments === 0) {
      const endTime =
        typeof performance !== 'undefined' ? performance.now() : Date.now();
      return {
        query,
        preprocessedQuery,
        results: [],
        nonZeroCandidates: 0,
        totalDocuments: this.totalDocuments,
        thresholdApplied,
        inVocabularyTerms,
        outOfVocabularyTerms,
        queryMagnitude: 0,
        responseTimeMs: Math.max(0, endTime - startTime),
        timestamp: Date.now(),
      };
    }

    // Score every indexed document with Cosine Similarity against the query vector
    const rawResults: Array<Omit<SearchResult, 'rank'>> = [];
    let nonZeroCandidates = 0;

    for (const doc of this.documents) {
      if (doc.magnitude === 0) {
        continue;
      }

      const dotProduct = computeDotProduct(doc.vector, queryVector);
      if (dotProduct <= 0) {
        continue;
      }

      const cosineSimilarity = computeCosineSimilarity(
        doc.vector,
        queryVector,
        doc.magnitude,
        queryMagnitude,
      );

      if (cosineSimilarity <= 0) {
        continue;
      }

      nonZeroCandidates += 1;

      if (cosineSimilarity < thresholdApplied) {
        continue;
      }

      const termDetails: TermWeightDetail[] = [];
      for (const [term, queryTfIdf] of queryVector.entries()) {
        const docTfIdf = doc.vector.get(term);
        if (docTfIdf !== undefined && docTfIdf > 0) {
          termDetails.push({
            term,
            docCount: doc.termCounts.get(term) ?? 0,
            docTf: doc.tf.get(term) ?? 0,
            docDf: this.documentFrequency.get(term) ?? 0,
            idf: this.idf.get(term) ?? 0,
            docTfIdf,
            queryCount: queryTermCounts.get(term) ?? 0,
            queryTf: queryTfMap.get(term) ?? 0,
            queryTfIdf,
            contribution: docTfIdf * queryTfIdf,
          });
        }
      }

      termDetails.sort(
        (a, b) => b.contribution - a.contribution || a.term.localeCompare(b.term),
      );

      rawResults.push({
        record: doc.record,
        cosineSimilarity,
        relevancePercentage: cosineSimilarity * 100,
        matchedTerms: termDetails.map((detail) => detail.term),
        dotProduct,
        docMagnitude: doc.magnitude,
        queryMagnitude,
        termDetails,
      });
    }

    // Rank results by cosine similarity descending; break ties deterministically by ID
    rawResults.sort(
      (a, b) =>
        b.cosineSimilarity - a.cosineSimilarity ||
        a.record.id.localeCompare(b.record.id),
    );

    const sliced =
      typeof options.maxResults === 'number' && options.maxResults >= 0
        ? rawResults.slice(0, options.maxResults)
        : rawResults;

    const results: SearchResult[] = sliced.map((item, idx) => ({
      ...item,
      rank: idx + 1,
    }));

    const endTime =
      typeof performance !== 'undefined' ? performance.now() : Date.now();

    return {
      query,
      preprocessedQuery,
      results,
      nonZeroCandidates,
      totalDocuments: this.totalDocuments,
      thresholdApplied,
      inVocabularyTerms,
      outOfVocabularyTerms,
      queryMagnitude,
      responseTimeMs: Math.max(0, endTime - startTime),
      timestamp: Date.now(),
    };
  }
}

/**
 * Convenience factory to build a TF-IDF index from parsed XML records.
 */
export function buildTFIDFIndex(records: KnowledgeRecord[]): TFIDFIndex {
  return new TFIDFIndex(records);
}
