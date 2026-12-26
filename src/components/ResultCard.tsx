import { useState } from 'react';
import { Award, ChevronDown, ChevronUp, FileCode2, Info, Tag } from 'lucide-react';
import { formatPercent, formatScore } from '../services/retrievalService';
import type { SearchResult } from '../types/retrieval';

interface ResultCardProps {
  result: SearchResult;
  isTopResult?: boolean;
  defaultExpanded?: boolean;
}

export function ResultCard({
  result,
  isTopResult = false,
  defaultExpanded = false,
}: ResultCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const {
    record,
    rank,
    cosineSimilarity,
    relevancePercentage,
    matchedTerms,
    dotProduct,
    docMagnitude,
    queryMagnitude,
    termDetails,
  } = result;

  const clampedBarWidth = Math.min(100, Math.max(2, relevancePercentage));

  return (
    <article
      className={`editorial-card rounded-2xl transition-all duration-200 ${
        isTopResult
          ? 'border-maroon/45 p-5 sm:p-8 ring-1 ring-maroon/15'
          : 'p-4 sm:p-6 hover:border-maroon/35'
      }`}
    >
      {/* Top metadata row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {isTopResult ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#542C2A] px-3 py-1 text-xs font-medium text-[#FFFCF6] dark:bg-[#7D3B38]">
              <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Top Ranked · #{rank}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-maroon">
              Rank #{rank}
            </span>
          )}

          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-bg/60 px-2.5 py-1 font-mono text-[0.72rem] text-muted">
            <FileCode2 className="h-3 w-3 shrink-0" aria-hidden="true" />
            {record.id}
          </span>

          <span className="inline-flex items-center gap-1 rounded-full bg-terracotta-soft px-2.5 py-1 text-xs font-medium text-terracotta">
            <Tag className="h-3 w-3 shrink-0" aria-hidden="true" />
            {record.category}
          </span>
        </div>

        {/* Relevance percentage from Cosine Similarity */}
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-bg/50 px-3 py-2 sm:justify-end sm:border-0 sm:bg-transparent sm:p-0">
          <div className="sm:text-right">
            <p className="font-serif text-lg font-semibold leading-none text-maroon">
              {formatPercent(relevancePercentage)}
            </p>
            <p className="mt-1 text-[0.68rem] uppercase tracking-[0.08em] text-muted">
              Cosine Similarity
            </p>
          </div>
          <div
            className="h-2 w-24 shrink-0 overflow-hidden rounded-full bg-surface sm:w-20"
            role="meter"
            aria-valuenow={Number(relevancePercentage.toFixed(1))}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Cosine similarity relevance ${formatPercent(relevancePercentage)}`}
          >
            <div
              className="h-full rounded-full bg-maroon transition-all duration-300"
              style={{ width: `${clampedBarWidth}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question & Answer */}
      <h2
        className={`mt-4 break-words font-serif font-semibold leading-snug text-ink ${
          isTopResult ? 'text-xl sm:text-[1.75rem]' : 'text-lg sm:text-xl'
        }`}
      >
        {record.question}
      </h2>

      <p
        className={`mt-3 break-words leading-relaxed text-ink/90 ${
          isTopResult ? 'text-[0.95rem] sm:text-[1.03rem]' : 'text-sm sm:text-[0.95rem]'
        }`}
      >
        {record.answer}
      </p>

      {/* Matched query terms */}
      <div className="mt-5 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-medium text-muted">Matched keywords:</span>
        {matchedTerms.map((term) => (
          <span
            key={term}
            className="rounded-md border border-maroon/20 bg-maroon-soft px-2 py-0.5 font-mono text-[0.75rem] text-maroon"
          >
            {term}
          </span>
        ))}
      </div>

      {/* Expandable Why this result? panel */}
      <div className="mt-5 border-t border-border pt-3.5">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-2 rounded-lg py-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-maroon transition-colors hover:text-terracotta focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon"
        >
          <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Why this result?</span>
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
        </button>

        {expanded && (
          <div className="mt-3.5 animate-fade-up rounded-xl border border-border bg-bg/70 p-3.5 sm:p-5">
            {/* Key vector calculation summary */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
              <div className="rounded-lg border border-border bg-card p-3">
                <p className="text-[0.65rem] uppercase tracking-[0.08em] text-muted sm:text-[0.68rem]">
                  Ranking Position
                </p>
                <p className="mt-1 font-serif text-lg font-semibold text-maroon">
                  #{rank}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-card p-3">
                <p className="text-[0.65rem] uppercase tracking-[0.08em] text-muted sm:text-[0.68rem]">
                  Cosine Similarity
                </p>
                <p className="mt-1 break-all font-mono text-sm font-medium text-ink">
                  {formatScore(cosineSimilarity, 4)}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-card p-3">
                <p className="text-[0.65rem] uppercase tracking-[0.08em] text-muted sm:text-[0.68rem]">
                  Dot Product (A · B)
                </p>
                <p className="mt-1 break-all font-mono text-sm font-medium text-ink">
                  {formatScore(dotProduct, 5)}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-card p-3">
                <p className="text-[0.65rem] uppercase tracking-[0.08em] text-muted sm:text-[0.68rem]">
                  Norms ||Q|| × ||D||
                </p>
                <p className="mt-1 break-all font-mono text-xs font-medium text-ink">
                  {formatScore(queryMagnitude, 3)} × {formatScore(docMagnitude, 3)}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-muted">
              Note: This score measures geometric angle similarity between TF-IDF
              vectors in the corpus vocabulary—it is a statistical retrieval metric, not
              an AI confidence score.
            </p>

            {/* Mobile stacked TF-IDF breakdown (no horizontal scroll needed) */}
            <div className="mt-4 space-y-2.5 sm:hidden">
              {termDetails.map((detail) => (
                <div
                  key={detail.term}
                  className="rounded-lg border border-border bg-card p-3"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-2">
                    <span className="font-mono text-xs font-semibold text-maroon">
                      {detail.term}
                      <span className="ml-1 font-sans text-[0.7rem] font-normal text-muted">
                        (×{detail.docCount})
                      </span>
                    </span>
                    <span className="rounded bg-terracotta-soft px-2 py-0.5 font-mono text-[0.68rem] font-medium text-terracotta">
                      +{formatScore(detail.contribution, 5)}
                    </span>
                  </div>
                  <dl className="mt-2.5 grid grid-cols-3 gap-2 text-[0.7rem]">
                    <div>
                      <dt className="text-muted">Doc TF</dt>
                      <dd className="font-mono font-medium text-ink">
                        {formatScore(detail.docTf, 4)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">DF</dt>
                      <dd className="font-mono font-medium text-ink">{detail.docDf}</dd>
                    </div>
                    <div>
                      <dt className="text-muted">IDF</dt>
                      <dd className="font-mono font-medium text-ink">
                        {formatScore(detail.idf, 3)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted">Doc TF-IDF</dt>
                      <dd className="font-mono font-medium text-ink">
                        {formatScore(detail.docTfIdf, 4)}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-muted">Query TF-IDF</dt>
                      <dd className="font-mono font-medium text-ink">
                        {formatScore(detail.queryTfIdf, 4)}
                      </dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>

            {/* Desktop & tablet per-term TF-IDF breakdown table */}
            <div className="mt-4 hidden overflow-x-auto rounded-lg border border-border bg-card sm:block">
              <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-border bg-surface/65 text-[0.68rem] uppercase tracking-[0.08em] text-muted">
                    <th className="px-3 py-2 font-semibold">Term</th>
                    <th className="px-3 py-2 font-semibold text-right">Doc TF</th>
                    <th className="px-3 py-2 font-semibold text-right">DF</th>
                    <th className="px-3 py-2 font-semibold text-right">IDF</th>
                    <th className="px-3 py-2 font-semibold text-right">Doc TF-IDF</th>
                    <th className="px-3 py-2 font-semibold text-right">Query TF-IDF</th>
                    <th className="px-3 py-2 font-semibold text-right">Contribution</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-mono">
                  {termDetails.map((detail) => (
                    <tr key={detail.term} className="hover:bg-surface/40">
                      <td className="px-3 py-2 font-semibold text-maroon">
                        {detail.term}
                        <span className="ml-1.5 font-sans text-[0.68rem] font-normal text-muted">
                          (×{detail.docCount})
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right text-ink">
                        {formatScore(detail.docTf, 4)}
                      </td>
                      <td className="px-3 py-2 text-right text-muted">{detail.docDf}</td>
                      <td className="px-3 py-2 text-right text-ink">
                        {formatScore(detail.idf, 3)}
                      </td>
                      <td className="px-3 py-2 text-right text-ink">
                        {formatScore(detail.docTfIdf, 4)}
                      </td>
                      <td className="px-3 py-2 text-right text-ink">
                        {formatScore(detail.queryTfIdf, 4)}
                      </td>
                      <td className="px-3 py-2 text-right font-medium text-terracotta">
                        {formatScore(detail.contribution, 5)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
