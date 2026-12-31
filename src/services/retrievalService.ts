export const DEFAULT_MIN_THRESHOLD = 0.01;

export const SUGGESTED_QUERIES: readonly string[] = [
  'How does TF-IDF calculate term importance?',
  'What is Cosine Similarity?',
  'Explain inverted index structure',
  'Difference between stemming and lemmatization',
  'How does PageRank measure authority?',
  'Precision, recall, and F1 score',
];

export const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  Foundations:
    'Core principles of Information Retrieval, query processing, and extracting structured facts from text.',
  'Web Search':
    'Search engine architecture, large-scale crawling, politeness, and hyperlink authority via PageRank.',
  'Text Processing':
    'Tokenization, stop-word filtering, stemming, lemmatization, and empirical corpus laws.',
  'Indexing & Data Structures':
    'Inverted indexes, postings lists, suffix trees, and suffix arrays for rapid lookup.',
  'Retrieval Models & Ranking':
    'Boolean retrieval, Vector Space Model, TF-IDF, Cosine Similarity, BM25, and ranking algorithms.',
  'Evaluation Metrics':
    'Measuring system quality with Precision, Recall, F-measure, and Mean Average Precision.',
  'Structured Information':
    'Hierarchical XML storage, DOMParser extraction, and metadata-aware retrieval.',
  'Politics & Governance':
    'Parliamentary functions, democratic representation, lawmaking, and public accountability.',
  'Environment & Climate':
    'Climate change causes, environmental impacts, sustainability, and conservation practices.',
  'Society & Media':
    'Social media awareness, misinformation challenges, digital literacy, and fact checking.',
  'Technology & Innovation':
    'Artificial Intelligence transformations across education, healthcare, and daily life.',
  'General Awareness & Safety':
    'Emergency preparedness and practical safety steps during floods and earthquakes.',
};

/**
 * Formats a floating-point number to a fixed decimal display cleanly.
 */
export function formatScore(value: number, decimals = 4): string {
  if (!Number.isFinite(value)) {
    return (0).toFixed(decimals);
  }
  return value.toFixed(decimals);
}

/**
 * Formats a relevance percentage derived from Cosine Similarity.
 */
export function formatPercent(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) {
    return '0.0%';
  }
  return `${Math.min(100, Math.max(0, value)).toFixed(decimals)}%`;
}

/**
 * Formats response time in milliseconds cleanly for sub-millisecond IR searches.
 */
export function formatLatency(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) {
    return '0.00 ms';
  }
  if (ms < 1) {
    return `${ms.toFixed(2)} ms`;
  }
  if (ms < 100) {
    return `${ms.toFixed(1)} ms`;
  }
  return `${Math.round(ms)} ms`;
}
