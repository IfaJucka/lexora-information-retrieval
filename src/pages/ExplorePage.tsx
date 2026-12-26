import { useEffect, useMemo, useState } from 'react';
import { BookOpen, FileCode2, Search, Tag, X } from 'lucide-react';
import { RecordDetailModal } from '../components/RecordDetailModal';
import { EmptyState } from '../components/StatusViews';
import { useLexora } from '../context/LexoraContext';
import type { KnowledgeRecord } from '../types/retrieval';

interface ExplorePageProps {
  initialCategory?: string;
  onCategoryConsumed?: () => void;
}

export function ExplorePage({
  initialCategory = 'All',
  onCategoryConsumed,
}: ExplorePageProps) {
  const { records, executeSearch } = useLexora();
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [keywordFilter, setKeywordFilter] = useState('');
  const [activeRecord, setActiveRecord] = useState<KnowledgeRecord | null>(null);

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
      onCategoryConsumed?.();
    }
  }, [initialCategory, onCategoryConsumed]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const record of records) {
      counts.set(record.category, (counts.get(record.category) ?? 0) + 1);
    }
    const sorted = Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
    return [{ name: 'All', count: records.length }, ...sorted];
  }, [records]);

  const filteredRecords = useMemo(() => {
    const needle = keywordFilter.trim().toLowerCase();
    return records.filter((record) => {
      const matchesCategory =
        selectedCategory === 'All' || record.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!needle) return true;

      return (
        record.id.toLowerCase().includes(needle) ||
        record.question.toLowerCase().includes(needle) ||
        record.answer.toLowerCase().includes(needle) ||
        record.category.toLowerCase().includes(needle) ||
        record.keywords.some((kw) => kw.toLowerCase().includes(needle))
      );
    });
  }, [records, selectedCategory, keywordFilter]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setKeywordFilter('');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-8 sm:px-6 sm:pb-12 sm:pt-10 lg:px-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 border-b border-border pb-6 sm:gap-6 sm:pb-8 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-terracotta">
            Explore Knowledge
          </p>
          <h1 className="mt-2 font-serif text-[1.85rem] font-semibold leading-tight tracking-[-0.015em] text-maroon sm:text-4xl">
            The Structured XML Library
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
            Browse every question-answer record parsed directly from{' '}
            <code className="break-all rounded bg-surface px-1.5 py-0.5 font-mono text-xs text-ink">
              public/data/knowledge.xml
            </code>
            . Filter by category or keyword to inspect complete entries.
          </p>
        </div>

        <div className="editorial-card inline-flex shrink-0 items-center gap-3 self-start rounded-xl px-4 py-3 md:self-auto">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-maroon-soft text-maroon">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="font-serif text-xl font-semibold leading-none text-ink">
              {records.length}
            </p>
            <p className="mt-1 text-[0.7rem] uppercase tracking-[0.08em] text-muted">
              Total XML Records
            </p>
          </div>
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="mt-5 flex flex-col gap-3 sm:mt-6 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
        <div className="relative w-full lg:max-w-sm">
          <label htmlFor="explore-filter-input" className="sr-only">
            Filter records by keyword
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            id="explore-filter-input"
            type="text"
            value={keywordFilter}
            onChange={(e) => setKeywordFilter(e.target.value)}
            placeholder="Filter by keyword, topic, or ID…"
            className="w-full rounded-xl border border-border bg-card py-2.5 pl-10 pr-10 text-base text-ink placeholder:text-muted/80 transition-colors focus:border-maroon/60 focus:outline-none focus:ring-4 focus:ring-maroon/10 sm:text-sm"
          />
          {keywordFilter && (
            <button
              type="button"
              onClick={() => setKeywordFilter('')}
              aria-label="Clear keyword filter"
              className="absolute right-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-surface hover:text-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <p className="text-xs text-muted">
          Showing <strong className="text-ink">{filteredRecords.length}</strong> of{' '}
          <strong className="text-ink">{records.length}</strong> records
        </p>
      </div>

      {/* Category pills: horizontally scrollable rail on small phones, wrapping grid on sm+ */}
      <div
        className="mt-4 flex max-w-full flex-nowrap gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible sm:pb-0"
        role="tablist"
        aria-label="Filter knowledge records by category"
      >
        {categories.map(({ name, count }) => {
          const isActive = selectedCategory === name;
          return (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedCategory(name)}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon sm:py-1.5 ${
                isActive
                  ? 'border-[#542C2A] bg-[#542C2A] text-[#FFFCF6] dark:border-[#7D3B38] dark:bg-[#7D3B38]'
                  : 'border-border bg-card text-ink hover:border-maroon/40 hover:text-maroon'
              }`}
            >
              <span>{name}</span>
              <span
                className={`font-mono text-[0.68rem] ${
                  isActive ? 'text-[#FFFCF6]/80' : 'text-muted'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Record cards grid */}
      <div className="mt-6 sm:mt-8">
        {filteredRecords.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredRecords.map((record) => (
              <article
                key={record.id}
                onClick={() => setActiveRecord(record)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveRecord(record);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`Read full answer for ${record.question}`}
                className="editorial-card group flex h-full cursor-pointer flex-col justify-between rounded-2xl p-5 text-left transition-all hover:-translate-y-0.5 hover:border-maroon/45 focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon sm:p-6"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full border border-border bg-bg px-2 py-0.5 font-mono text-[0.7rem] text-muted">
                      <FileCode2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {record.id}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-terracotta-soft px-2 py-0.5 text-[0.7rem] font-medium text-terracotta">
                      <Tag className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                      {record.category}
                    </span>
                  </div>

                  <h2 className="mt-4 break-words font-serif text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-maroon">
                    {record.question}
                  </h2>

                  <p className="mt-2.5 line-clamp-3 break-words text-sm leading-relaxed text-muted">
                    {record.answer}
                  </p>
                </div>

                <div className="mt-5 border-t border-border pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {record.keywords.slice(0, 3).map((kw) => (
                      <span
                        key={kw}
                        className="rounded bg-surface px-2 py-0.5 text-[0.7rem] text-ink/85"
                      >
                        {kw}
                      </span>
                    ))}
                    {record.keywords.length > 3 && (
                      <span className="rounded px-1.5 py-0.5 text-[0.7rem] text-muted">
                        +{record.keywords.length - 3}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-[0.09em] text-maroon">
                    Read complete answer →
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No records match your filters"
            description="Try clearing the keyword filter or choosing a different category to view more XML entries."
            actionLabel="Reset filters"
            onAction={resetFilters}
          />
        )}
      </div>

      <RecordDetailModal
        record={activeRecord}
        onClose={() => setActiveRecord(null)}
        onSearchRelated={(query) => executeSearch(query)}
      />
    </div>
  );
}
