import { ArrowLeft, Clock, SlidersHorizontal, Trash2 } from 'lucide-react';
import { AnalyticsStrip } from '../components/AnalyticsStrip';
import { ResultCard } from '../components/ResultCard';
import { SearchBar } from '../components/SearchBar';
import { EmptyState } from '../components/StatusViews';
import { useLexora } from '../context/LexoraContext';
import {
  DEFAULT_MIN_THRESHOLD,
  formatLatency,
  formatScore,
  SUGGESTED_QUERIES,
} from '../services/retrievalService';

export function SearchResultsPage() {
  const {
    currentQuery,
    setCurrentQuery,
    executeSearch,
    clearSearch,
    minThreshold,
    setMinThreshold,
    searchResponse,
    history,
    clearHistory,
    navigate,
  } = useLexora();

  const hasResults = Boolean(searchResponse && searchResponse.results.length > 0);
  const filteredByThreshold =
    searchResponse &&
    searchResponse.nonZeroCandidates > searchResponse.results.length;

  return (
    <div className="mx-auto max-w-5xl px-4 pb-10 pt-6 sm:px-6 sm:pb-12 sm:pt-8 lg:px-8 animate-fade-up">
      {/* Back + link */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="inline-flex items-center gap-1.5 py-1.5 text-sm font-medium text-muted transition-colors hover:text-maroon"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          Back to Lexora Home
        </button>

        <button
          type="button"
          onClick={() => navigate('how-it-works')}
          className="py-1.5 text-xs font-medium text-terracotta underline-offset-4 hover:underline"
        >
          How are these scores calculated?
        </button>
      </div>

      {/* Refine search bar */}
      <div className="mt-4 sm:mt-5">
        <SearchBar
          value={currentQuery}
          onChange={setCurrentQuery}
          onSubmit={(query) => executeSearch(query)}
          onClear={clearSearch}
          size="compact"
          placeholder="Refine your question or try another concept…"
          id="results-search-input"
        />
      </div>

      {/* Session search history */}
      {history.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-medium text-muted">
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Session history:
          </span>
          {history.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => executeSearch(item.query)}
              className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-ink transition-colors hover:border-maroon/40 hover:text-maroon sm:py-1"
            >
              <span className="max-w-[180px] truncate sm:max-w-[220px]">
                {item.query}
              </span>
              <span className="shrink-0 font-mono text-[0.68rem] text-muted">
                {item.resultCount}
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={clearHistory}
            aria-label="Clear search history"
            className="inline-flex items-center gap-1 py-1.5 text-muted transition-colors hover:text-terracotta sm:ml-auto sm:py-1"
          >
            <Trash2 className="h-3 w-3 shrink-0" aria-hidden="true" />
            Clear history
          </button>
        </div>
      )}

      {/* Results header & threshold control */}
      {searchResponse && (
        <div className="mt-6 flex flex-col gap-5 border-b border-border pb-6 sm:mt-7 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-terracotta">
              Retrieval Results
            </p>
            <h1 className="mt-1.5 break-words font-serif text-xl font-semibold leading-snug text-ink sm:text-3xl">
              {searchResponse.results.length}{' '}
              {searchResponse.results.length === 1 ? 'answer' : 'answers'} for{' '}
              <span className="italic text-maroon">“{searchResponse.query}”</span>
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-muted">
              <span>
                Evaluated{' '}
                <strong className="text-ink">{searchResponse.totalDocuments}</strong> XML
                records
              </span>
              <span>
                Time:{' '}
                <strong className="font-mono text-ink">
                  {formatLatency(searchResponse.responseTimeMs)}
                </strong>
              </span>
              <span>
                Non-zero matches:{' '}
                <strong className="text-ink">{searchResponse.nonZeroCandidates}</strong>
              </span>
              <span>
                Query norm ||Q||:{' '}
                <strong className="font-mono text-ink">
                  {formatScore(searchResponse.queryMagnitude, 3)}
                </strong>
              </span>
            </div>

            {/* Processed tokens feedback */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[0.72rem] leading-relaxed">
              <span className="text-muted">Indexed query terms:</span>
              {searchResponse.inVocabularyTerms.length > 0 ? (
                searchResponse.inVocabularyTerms.map((term) => (
                  <span
                    key={term}
                    className="rounded bg-maroon-soft px-1.5 py-0.5 font-mono text-maroon"
                  >
                    {term}
                  </span>
                ))
              ) : (
                <span className="italic text-muted">none matched vocabulary</span>
              )}

              {searchResponse.preprocessedQuery.removedStopWords.length > 0 && (
                <span className="text-muted">
                  (removed:{' '}
                  {Array.from(
                    new Set(searchResponse.preprocessedQuery.removedStopWords),
                  ).join(', ')}
                  )
                </span>
              )}

              {searchResponse.outOfVocabularyTerms.length > 0 && (
                <span className="text-terracotta">
                  (not in corpus: {searchResponse.outOfVocabularyTerms.join(', ')})
                </span>
              )}
            </div>
          </div>

          {/* Configurable minimum threshold */}
          <div className="editorial-card w-full shrink-0 rounded-xl p-4 md:w-64">
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="threshold-slider"
                className="inline-flex items-center gap-1.5 font-medium text-ink"
              >
                <SlidersHorizontal
                  className="h-3.5 w-3.5 shrink-0 text-maroon"
                  aria-hidden="true"
                />
                Min. Similarity
              </label>
              <span className="font-mono font-semibold text-maroon">
                {minThreshold.toFixed(2)}
              </span>
            </div>
            <input
              id="threshold-slider"
              type="range"
              min={0}
              max={0.5}
              step={0.01}
              value={minThreshold}
              onChange={(e) => setMinThreshold(parseFloat(e.target.value))}
              className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-surface accent-[#542C2A] dark:accent-[#C87B71]"
            />
            <div className="mt-1.5 flex justify-between text-[0.65rem] text-muted">
              <span>0.00 (all &gt; 0)</span>
              <span>0.50 (strict)</span>
            </div>
          </div>
        </div>
      )}

      {/* Results body */}
      <div className="mt-6 space-y-4 sm:mt-8 sm:space-y-5">
        {!searchResponse ? (
          <EmptyState
            title="Start with a question"
            description="Enter a query in the search bar above to retrieve ranked answers from the Lexora XML knowledge base using TF-IDF and Cosine Similarity."
            actionLabel="Explore all XML records"
            onAction={() => navigate('explore')}
          />
        ) : hasResults ? (
          searchResponse.results.map((result, idx) => (
            <ResultCard
              key={result.record.id}
              result={result}
              isTopResult={idx === 0}
              defaultExpanded={false}
            />
          ))
        ) : filteredByThreshold ? (
          <EmptyState
            title="No results met your similarity threshold"
            description={`Lexora found ${searchResponse.nonZeroCandidates} matching ${
              searchResponse.nonZeroCandidates === 1 ? 'record' : 'records'
            } with cosine similarity above 0, but all scored below your active threshold of ${minThreshold.toFixed(
              2,
            )}.`}
            actionLabel={`Reset threshold to ${DEFAULT_MIN_THRESHOLD.toFixed(2)}`}
            onAction={() => setMinThreshold(DEFAULT_MIN_THRESHOLD)}
          />
        ) : (
          <div className="space-y-6">
            <EmptyState
              title="No relevant answers found"
              description={
                searchResponse.preprocessedQuery.filteredTokens.length === 0
                  ? 'Your query contained only stop words or punctuation after preprocessing. Try using specific Information Retrieval terms such as "TF-IDF", "PageRank", or "inverted index".'
                  : 'None of the records in the Lexora XML knowledge base share indexed terms with your query. Try rephrasing with concepts from the corpus.'
              }
              actionLabel="Browse Explore Library"
              onAction={() => navigate('explore')}
            />

            <div className="text-center">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted">
                Try one of these queries
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {SUGGESTED_QUERIES.slice(0, 4).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => executeSearch(q)}
                    className="max-w-full rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-maroon/40 hover:text-maroon sm:py-1.5"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Analytics footer strip */}
      <div className="mt-10 sm:mt-12">
        <AnalyticsStrip compact />
      </div>
    </div>
  );
}
