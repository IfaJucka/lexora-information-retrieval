import {
  ArrowRight,
  BookMarked,
  Clock,
  FileCode2,
  Sigma,
  SlidersHorizontal,
} from 'lucide-react';
import { AnalyticsStrip } from '../components/AnalyticsStrip';
import { SearchBar } from '../components/SearchBar';
import { useLexora } from '../context/LexoraContext';
import {
  CATEGORY_DESCRIPTIONS,
  SUGGESTED_QUERIES,
} from '../services/retrievalService';

interface HomePageProps {
  onSelectCategory: (category: string) => void;
}

const PROCESS_PREVIEW = [
  {
    step: '01',
    title: 'Preprocess & Parse XML',
    description:
      'Your query is normalized, tokenized, and stripped of stop words while the browser DOMParser extracts structured XML records.',
    icon: FileCode2,
  },
  {
    step: '02',
    title: 'Weight with TF-IDF',
    description:
      'Every term across the shared corpus vocabulary is weighted by its local frequency and global rarity using IDF = log(N / DF).',
    icon: Sigma,
  },
  {
    step: '03',
    title: 'Rank via Cosine Similarity',
    description:
      'Lexora compares the geometric angle between query and document vectors to surface the closest matching answers first.',
    icon: SlidersHorizontal,
  },
];

export function HomePage({ onSelectCategory }: HomePageProps) {
  const {
    currentQuery,
    setCurrentQuery,
    executeSearch,
    clearSearch,
    index,
    history,
    navigate,
  } = useLexora();

  const stats = index?.getCorpusStatistics();

  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 sm:px-6 sm:pb-10 lg:px-8">
      {/* Hero section */}
      <section className="mx-auto max-w-3xl pb-10 pt-8 text-center sm:pb-20 sm:pt-20 animate-fade-up">
        <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-[0.72rem] font-medium text-muted sm:text-xs">
          <BookMarked className="h-3.5 w-3.5 shrink-0 text-terracotta" aria-hidden="true" />
          <span className="truncate">BAI515B · Information Retrieval Project</span>
        </div>

        <h1 className="mt-5 font-serif text-[1.95rem] font-semibold leading-[1.16] tracking-[-0.02em] text-maroon sm:mt-6 sm:text-5xl lg:text-[3.5rem] lg:leading-[1.12]">
          Discover knowledge, one question at a time.
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-muted sm:mt-5 sm:text-lg">
          An intelligent knowledge retrieval engine that finds meaningful answers from
          structured XML information—ranked deterministically using TF-IDF and Cosine
          Similarity.
        </p>

        {/* Primary search bar */}
        <div className="mx-auto mt-7 max-w-2xl sm:mt-9">
          <SearchBar
            value={currentQuery}
            onChange={setCurrentQuery}
            onSubmit={(query) => executeSearch(query)}
            onClear={clearSearch}
            size="large"
            placeholder="Ask a question about TF-IDF, PageRank, XML…"
            id="home-search-input"
          />
        </div>

        {/* Suggested questions */}
        <div className="mt-6">
          <p className="text-[0.7rem] font-medium uppercase tracking-[0.12em] text-muted sm:text-xs">
            Suggested questions
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {SUGGESTED_QUERIES.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => executeSearch(suggestion)}
                className="max-w-full rounded-full border border-border bg-card px-3.5 py-2 text-left text-xs font-medium leading-snug text-ink transition-all hover:border-maroon/45 hover:bg-maroon-soft hover:text-maroon focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon sm:py-1.5 sm:text-center"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        {/* Session history chips if user has searched before */}
        {history.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1 font-medium">
              <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
              Recent:
            </span>
            {history.slice(0, 4).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => executeSearch(item.query)}
                className="max-w-[240px] truncate rounded-md bg-surface/80 px-2.5 py-1.5 text-ink transition-colors hover:bg-surface hover:text-maroon sm:py-1"
              >
                {item.query}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Live session analytics */}
      <AnalyticsStrip />

      {/* Concise introduction to how retrieval works */}
      <section className="mt-14 sm:mt-20">
        <div className="flex flex-col justify-between gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:gap-4 sm:pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-terracotta">
              Retrieval Pipeline
            </p>
            <h2 className="mt-1.5 font-serif text-2xl font-semibold tracking-[-0.01em] text-ink sm:mt-2 sm:text-3xl">
              Transparent, mathematical search.
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('how-it-works')}
            className="inline-flex items-center gap-1.5 self-start py-1 text-sm font-medium text-maroon transition-colors hover:text-terracotta sm:self-auto"
          >
            Explore how it works
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:mt-8 sm:gap-5 md:grid-cols-3">
          {PROCESS_PREVIEW.map(({ step, title, description, icon: Icon }) => (
            <div
              key={step}
              className="editorial-card flex flex-col rounded-2xl p-5 transition-all hover:border-maroon/35 sm:p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-maroon-soft text-maroon">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="font-mono text-xs font-medium text-muted">{step}</span>
              </div>
              <h3 className="mt-4 font-serif text-lg font-semibold text-ink sm:mt-5 sm:text-xl">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured knowledge categories */}
      {stats && stats.categories.length > 0 && (
        <section className="mt-14 sm:mt-20">
          <div className="flex flex-col justify-between gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:gap-4 sm:pb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-terracotta">
                Curated Corpus
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-semibold tracking-[-0.01em] text-ink sm:mt-2 sm:text-3xl">
                Featured knowledge categories
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onSelectCategory('All')}
              className="inline-flex items-center gap-1.5 self-start py-1 text-sm font-medium text-maroon transition-colors hover:text-terracotta sm:self-auto"
            >
              Browse all {stats.totalDocuments} records
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2 lg:grid-cols-3">
            {stats.categories.map(({ name, count }) => (
              <button
                key={name}
                type="button"
                onClick={() => onSelectCategory(name)}
                className="editorial-card group flex h-full flex-col justify-between rounded-2xl p-5 text-left transition-all hover:-translate-y-0.5 hover:border-maroon/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon sm:p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-lg font-semibold text-ink transition-colors group-hover:text-maroon sm:text-xl">
                      {name}
                    </h3>
                    <span className="shrink-0 rounded-full bg-surface px-2.5 py-0.5 font-mono text-xs text-muted">
                      {count}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">
                    {CATEGORY_DESCRIPTIONS[name] ??
                      'Structured Information Retrieval concepts indexed from XML.'}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.1em] text-maroon">
                  Open category
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
