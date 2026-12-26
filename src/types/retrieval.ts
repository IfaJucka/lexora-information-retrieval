export type AppPage = 'home' | 'results' | 'explore' | 'how-it-works' | 'about';

export type ThemeMode = 'light' | 'dark';

export interface KnowledgeRecord {
  id: string;
  question: string;
  answer: string;
  category: string;
  keywords: string[];
  rawKeywords: string;
}

export interface KnowledgeCorpusMetadata {
  name: string;
  course: string;
  version: string;
  recordCount: number;
}

export interface ParsedKnowledgeBase {
  metadata: KnowledgeCorpusMetadata;
  records: KnowledgeRecord[];
}

export interface PreprocessedText {
  raw: string;
  normalized: string;
  tokens: string[];
  filteredTokens: string[];
  removedStopWords: string[];
}

export interface TermWeightDetail {
  term: string;
  docCount: number;
  docTf: number;
  docDf: number;
  idf: number;
  docTfIdf: number;
  queryCount: number;
  queryTf: number;
  queryTfIdf: number;
  /** Contribution to the raw dot product: docTfIdf * queryTfIdf */
  contribution: number;
}

export interface SearchResult {
  record: KnowledgeRecord;
  rank: number;
  /** Exact cosine similarity in [0, 1] for non-negative TF-IDF vectors */
  cosineSimilarity: number;
  /** Display percentage derived directly from cosineSimilarity * 100 */
  relevancePercentage: number;
  matchedTerms: string[];
  dotProduct: number;
  docMagnitude: number;
  queryMagnitude: number;
  termDetails: TermWeightDetail[];
}

export interface SearchOptions {
  /** Minimum cosine similarity required to include a result (default: 0.01) */
  minThreshold?: number;
  /** Optional upper bound on number of returned results */
  maxResults?: number;
}

export interface SearchResponse {
  query: string;
  preprocessedQuery: PreprocessedText;
  results: SearchResult[];
  /** Number of documents with non-zero cosine similarity before threshold filtering */
  nonZeroCandidates: number;
  /** Total documents evaluated in the corpus */
  totalDocuments: number;
  /** Active minimum cosine similarity threshold */
  thresholdApplied: number;
  /** Terms from the query that exist in the corpus vocabulary with IDF > 0 */
  inVocabularyTerms: string[];
  /** Terms from the query absent from the corpus vocabulary */
  outOfVocabularyTerms: string[];
  /** Query TF-IDF vector magnitude ||Q|| */
  queryMagnitude: number;
  /** Elapsed retrieval execution time in milliseconds */
  responseTimeMs: number;
  timestamp: number;
}

export interface SearchHistoryItem {
  id: string;
  query: string;
  resultCount: number;
  topSimilarity: number | null;
  responseTimeMs: number;
  timestamp: number;
}

export interface SessionAnalytics {
  totalRecords: number;
  totalSearches: number;
  latestResultCount: number | null;
  averageResponseTimeMs: number | null;
  totalResponseTimeMs: number;
}

export interface CorpusStatistics {
  totalDocuments: number;
  vocabularySize: number;
  totalTokens: number;
  averageDocumentLength: number;
  categories: Array<{ name: string; count: number }>;
}
