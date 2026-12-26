import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Compass,
  Database,
  Filter,
  FlaskConical,
  ListOrdered,
  MessageSquare,
  Sigma,
  Sparkles,
} from 'lucide-react';
import { useLexora } from '../context/LexoraContext';
import { formatScore } from '../services/retrievalService';
import { preprocessText } from '../utils/textProcessing';

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'User Query',
    description:
      'A user enters a natural-language question or keyword phrase into Lexora. Empty and whitespace-only inputs are handled gracefully.',
    icon: MessageSquare,
  },
  {
    number: '02',
    title: 'Text Preprocessing',
    description:
      'Text is converted to lowercase, possessives and punctuation are stripped, strings are split into tokens, and common English stop words are removed.',
    icon: Filter,
  },
  {
    number: '03',
    title: 'XML Dataset Retrieval',
    description:
      'The browser’s native DOMParser reads public/data/knowledge.xml and extracts each record’s ID, question, answer, category, and keywords.',
    icon: Database,
  },
  {
    number: '04',
    title: 'TF-IDF Calculation',
    description:
      'Using a single shared corpus vocabulary, Term Frequency and Inverse Document Frequency are multiplied to form weighted vectors for documents and query.',
    icon: Sigma,
  },
  {
    number: '05',
    title: 'Cosine Similarity',
    description:
      'The angle between the query vector and every document vector is measured via their dot product divided by the product of their Euclidean norms.',
    icon: Compass,
  },
  {
    number: '06',
    title: 'Result Ranking',
    description:
      'Zero-similarity documents and records below the configurable threshold are filtered out; the remaining records are sorted from highest similarity to lowest.',
    icon: ListOrdered,
  },
  {
    number: '07',
    title: 'Answer Display',
    description:
      'The top result is featured prominently alongside matched keywords, XML record ID, relevance percentage, and an expandable mathematical breakdown.',
    icon: Sparkles,
  },
];

const CORE_CONCEPTS = [
  {
    term: 'XML (Extensible Markup Language)',
    summary:
      'XML stores knowledge in a structured, hierarchical tree of human-readable tags (<record>, <question>, <answer>, <category>, <keywords>). Using DOMParser inside the browser enables Lexora to parse and validate records directly without needing a database server.',
  },
  {
    term: 'Tokenization',
    summary:
      'Tokenization breaks a raw sentence into discrete alphanumeric units called tokens. Hyphens and punctuation are converted into word boundaries so compound expressions like “TF-IDF” become cleanly searchable tokens (“tf”, “idf”).',
  },
  {
    term: 'Stop-Word Removal',
    summary:
      'High-frequency function words (“the”, “is”, “and”, “of”, “how”) carry minimal topical distinction. Removing them reduces vector noise and ensures similarity focuses on informative domain terms while preserving IR acronyms like “XML”, “TF”, and “IDF”.',
  },
  {
    term: 'TF-IDF Weighting',
    summary:
      'Term Frequency–Inverse Document Frequency balances two forces: how often a word appears inside one record (local importance) and how rarely it appears across the entire collection (global discrimination).',
  },
  {
    term: 'Cosine Similarity',
    summary:
      'Rather than counting raw overlapping words—which unfairly favors long passages—Cosine Similarity compares vector direction. Scores range from 0 (no shared weighted terms) to 1 (identical directional term profile).',
  },
];

export function HowItWorksPage() {
  const { index, executeSearch } = useLexora();
  const [sampleQuery, setSampleQuery] = useState(
    'How does TF-IDF compare with Cosine Similarity?',
  );

  const inspection = useMemo(() => {
    const processed = preprocessText(sampleQuery);
    const uniqueTokens = Array.from(new Set(processed.filteredTokens));
    const stats = index?.getCorpusStatistics();

    const termStats = uniqueTokens.map((term) => {
      const df = index?.getDf(term) ?? 0;
      const idf = index?.getIdf(term) ?? 0;
      return { term, df, idf };
    });

    return { processed, termStats, totalDocs: stats?.totalDocuments ?? 0 };
  }, [sampleQuery, index]);

  return (
    <div className="mx-auto max-w-5xl px-4 pb-10 pt-8 sm:px-6 sm:pb-12 sm:pt-10 lg:px-8 animate-fade-up">
      {/* Header */}
      <header className="border-b border-border pb-6 sm:pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-terracotta">
          Methodology &amp; Mathematics
        </p>
        <h1 className="mt-2 font-serif text-[1.85rem] font-semibold leading-tight tracking-[-0.015em] text-maroon sm:text-4xl">
          How Lexora Retrieves Answers
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Every search result in Lexora is computed live in your browser using classical
          Vector Space Model Information Retrieval—no hardcoded responses, no external
          AI APIs, and full transparency at every step.
        </p>
      </header>

      {/* 7-step visual workflow */}
      <section className="mt-10 sm:mt-12">
        <h2 className="font-serif text-xl font-semibold text-ink sm:text-2xl">
          Seven-Step Retrieval Workflow
        </h2>
        <div className="mt-5 space-y-2.5 sm:mt-6 sm:space-y-3">
          {WORKFLOW_STEPS.map(({ number, title, description, icon: Icon }, idx) => (
            <div key={number}>
              <div className="editorial-card flex items-start gap-3.5 rounded-2xl p-4 sm:items-center sm:gap-4 sm:p-6">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-maroon-soft text-maroon sm:h-11 sm:w-11">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-mono text-xs font-semibold text-terracotta">
                      Step {number}
                    </span>
                    <h3 className="font-serif text-base font-semibold text-ink sm:text-xl">
                      {title}
                    </h3>
                  </div>
                  <p className="mt-1 break-words text-sm leading-relaxed text-muted">
                    {description}
                  </p>
                </div>
              </div>
              {idx < WORKFLOW_STEPS.length - 1 && (
                <div className="flex justify-center py-0.5 text-border sm:py-1" aria-hidden="true">
                  <ArrowDown className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Mathematical formulation */}
      <section className="mt-12 sm:mt-16">
        <h2 className="font-serif text-xl font-semibold text-ink sm:text-2xl">
          Mathematical Foundations
        </h2>
        <p className="mt-2 text-sm text-muted">
          Lexora applies the exact same preprocessing, vocabulary, and natural-logarithm
          IDF across both the XML document corpus and incoming user queries.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:mt-6 sm:gap-5 md:grid-cols-3">
          {/* TF-IDF */}
          <div className="editorial-card flex flex-col justify-between rounded-2xl p-5 sm:p-6">
            <div>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-terracotta">
                Term Weighting
              </p>
              <div className="math-display mt-4 overflow-x-auto rounded-xl border border-border bg-bg px-3 py-5 text-center text-[0.95rem] font-medium text-maroon sm:px-4 sm:text-lg">
                TF-IDF(<em>t</em>, <em>d</em>) = TF(<em>t</em>, <em>d</em>) × IDF(<em>t</em>)
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              Combines normalized term frequency{' '}
              <span className="font-mono text-ink">count(t, d) / |d|</span> with global
              term rarity across the corpus.
            </p>
          </div>

          {/* IDF */}
          <div className="editorial-card flex flex-col justify-between rounded-2xl p-5 sm:p-6">
            <div>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-terracotta">
                Inverse Document Frequency
              </p>
              <div className="math-display mt-4 overflow-x-auto rounded-xl border border-border bg-bg px-3 py-5 text-center text-[0.95rem] font-medium text-maroon sm:px-4 sm:text-lg">
                IDF(<em>t</em>) = log
                <span className="ml-1 inline-flex flex-col items-center align-middle text-sm leading-tight">
                  <span className="border-b border-maroon px-1.5 pb-0.5">
                    <em>N</em>
                  </span>
                  <span className="px-1.5 pt-0.5">
                    DF(<em>t</em>)
                  </span>
                </span>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              <strong className="text-ink">N</strong> is total XML documents;{' '}
              <strong className="text-ink">DF(t)</strong> is the number of documents
              containing term <strong className="text-ink">t</strong>. Terms in every
              document evaluate to log(1) = 0.
            </p>
          </div>

          {/* Cosine Similarity */}
          <div className="editorial-card flex flex-col justify-between rounded-2xl p-5 sm:p-6">
            <div>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-terracotta">
                Vector Similarity
              </p>
              <div className="math-display mt-4 overflow-x-auto rounded-xl border border-border bg-bg px-3 py-4 text-center text-sm font-medium text-maroon sm:px-4 sm:text-base">
                <div className="mb-1.5 font-sans text-[0.68rem] uppercase tracking-wider text-muted sm:text-xs">
                  Cosine Similarity(A, B) =
                </div>
                <span className="inline-flex flex-col items-center leading-tight">
                  <span className="border-b border-maroon px-2 pb-1">
                    <strong>A</strong> · <strong>B</strong>
                  </span>
                  <span className="px-2 pt-1">
                    ‖<strong>A</strong>‖ × ‖<strong>B</strong>‖
                  </span>
                </span>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              Measures directional alignment between query vector{' '}
              <strong className="text-ink">A</strong> and document vector{' '}
              <strong className="text-ink">B</strong>. Zero-magnitude vectors safely
              return 0.
            </p>
          </div>
        </div>
      </section>

      {/* Live Query Inspector Lab */}
      <section className="mt-12 sm:mt-16">
        <div className="editorial-card rounded-2xl p-5 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 sm:items-center">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-maroon-soft text-maroon">
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="font-serif text-lg font-semibold text-ink sm:text-2xl">
                  Interactive Preprocessing &amp; IDF Lab
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">
                  Inspect how Lexora tokenizes text and computes live IDF weights from the{' '}
                  {inspection.totalDocs}-record XML corpus.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => executeSearch(sampleQuery)}
              className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#542C2A] px-4 py-2.5 text-xs font-medium text-[#FFFCF6] transition-colors hover:bg-[#3F201E] dark:bg-[#7D3B38] sm:w-auto sm:py-2"
            >
              Run as real search
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-5">
            <label
              htmlFor="lab-query-input"
              className="text-xs font-medium uppercase tracking-[0.1em] text-muted"
            >
              Test phrase
            </label>
            <input
              id="lab-query-input"
              type="text"
              value={sampleQuery}
              onChange={(e) => setSampleQuery(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border bg-bg px-4 py-2.5 text-base text-ink focus:border-maroon/60 focus:outline-none focus:ring-4 focus:ring-maroon/10 sm:text-sm"
              placeholder="Type any Information Retrieval question…"
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-bg/70 p-4">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-muted">
                Removed Stop Words ({inspection.processed.removedStopWords.length})
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {inspection.processed.removedStopWords.length > 0 ? (
                  inspection.processed.removedStopWords.map((sw, i) => (
                    <span
                      key={`${sw}-${i}`}
                      className="rounded border border-border bg-card px-2 py-0.5 font-mono text-xs text-muted line-through"
                    >
                      {sw}
                    </span>
                  ))
                ) : (
                  <span className="text-xs italic text-muted">None</span>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-bg/70 p-4">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-muted">
                Retained Tokens ({inspection.processed.filteredTokens.length})
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {inspection.processed.filteredTokens.length > 0 ? (
                  inspection.processed.filteredTokens.map((tok, i) => (
                    <span
                      key={`${tok}-${i}`}
                      className="rounded border border-maroon/20 bg-maroon-soft px-2 py-0.5 font-mono text-xs text-maroon"
                    >
                      {tok}
                    </span>
                  ))
                ) : (
                  <span className="text-xs italic text-muted">None</span>
                )}
              </div>
            </div>
          </div>

          {inspection.termStats.length > 0 && (
            <>
              {/* Mobile stacked term cards (no horizontal scroll) */}
              <div className="mt-5 space-y-2.5 sm:hidden">
                {inspection.termStats.map(({ term, df, idf }) => (
                  <div
                    key={term}
                    className="rounded-xl border border-border bg-card p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-sm font-semibold text-maroon">
                        {term}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[0.68rem] font-medium ${
                          df > 0
                            ? 'bg-maroon-soft text-maroon'
                            : 'bg-terracotta-soft text-terracotta'
                        }`}
                      >
                        {df > 0 ? 'In vocabulary' : 'Out of vocabulary'}
                      </span>
                    </div>
                    <dl className="mt-2.5 grid grid-cols-2 gap-3 border-t border-border/70 pt-2.5 text-xs">
                      <div>
                        <dt className="text-[0.68rem] text-muted">Corpus DF(t)</dt>
                        <dd className="font-mono font-medium text-ink">
                          {df} / {inspection.totalDocs}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[0.68rem] text-muted">Computed IDF(t)</dt>
                        <dd className="font-mono font-medium text-ink">
                          {formatScore(idf, 4)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>

              {/* Desktop & tablet table */}
              <div className="mt-5 hidden overflow-x-auto rounded-xl border border-border bg-card sm:block">
                <table className="w-full min-w-[400px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-border bg-surface/65 text-[0.68rem] uppercase tracking-[0.08em] text-muted">
                      <th className="px-4 py-2.5 font-semibold">Term</th>
                      <th className="px-4 py-2.5 font-semibold text-right">
                        Corpus DF(t)
                      </th>
                      <th className="px-4 py-2.5 font-semibold text-right">
                        Computed IDF(t)
                      </th>
                      <th className="px-4 py-2.5 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border font-mono">
                    {inspection.termStats.map(({ term, df, idf }) => (
                      <tr key={term}>
                        <td className="px-4 py-2 font-semibold text-maroon">{term}</td>
                        <td className="px-4 py-2 text-right text-ink">
                          {df} / {inspection.totalDocs}
                        </td>
                        <td className="px-4 py-2 text-right text-ink">
                          {formatScore(idf, 4)}
                        </td>
                        <td className="px-4 py-2 text-right font-sans text-[0.72rem]">
                          {df > 0 ? (
                            <span className="text-maroon">In vocabulary</span>
                          ) : (
                            <span className="text-terracotta">Out of vocabulary</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Core concept glossary */}
      <section className="mt-12 sm:mt-16">
        <h2 className="font-serif text-xl font-semibold text-ink sm:text-2xl">
          Key Concepts Explained Simply
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:mt-6 md:grid-cols-2">
          {CORE_CONCEPTS.map(({ term, summary }) => (
            <div key={term} className="editorial-card rounded-2xl p-5 sm:p-6">
              <h3 className="font-serif text-lg font-semibold text-maroon">{term}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted sm:mt-2.5">
                {summary}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
