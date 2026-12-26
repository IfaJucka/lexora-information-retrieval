import { Database } from 'lucide-react';
import { useLexora } from '../context/LexoraContext';
import type { AppPage } from '../types/retrieval';
import { LexoraLogo } from './LexoraLogo';

const FOOTER_LINKS: ReadonlyArray<{ page: AppPage; label: string }> = [
  { page: 'home', label: 'Search' },
  { page: 'explore', label: 'Explore Library' },
  { page: 'how-it-works', label: 'How It Works' },
  { page: 'about', label: 'About Lexora' },
];

export function Footer() {
  const { navigate, analytics } = useLexora();

  return (
    <footer className="mt-14 border-t border-border bg-surface/55 sm:mt-20">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr] md:gap-10">
          <div className="sm:col-span-2 md:col-span-1">
            <LexoraLogo size="sm" showTagline />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              An intelligent knowledge retrieval engine that finds meaningful answers
              from structured XML information using TF-IDF weighting and Cosine
              Similarity.
            </p>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-maroon">
              Navigation
            </h3>
            <ul className="mt-3.5 space-y-1.5">
              {FOOTER_LINKS.map(({ page, label }) => (
                <li key={page}>
                  <button
                    type="button"
                    onClick={() => navigate(page)}
                    className="py-1 text-sm text-muted transition-colors hover:text-maroon"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-maroon">
              Academic Context
            </h3>
            <p className="mt-3.5 text-sm font-medium text-ink">
              BAI515B — Information Retrieval
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Anjuman Institute of Technology and Management
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted">
              <Database className="h-3.5 w-3.5 shrink-0 text-terracotta" aria-hidden="true" />
              <span>{analytics.totalRecords} XML records indexed</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-xs text-muted sm:mt-10 sm:flex-row sm:items-center sm:gap-3">
          <p>© {new Date().getFullYear()} Lexora — Discover Knowledge Differently.</p>
          <p>Zero backend · Zero external AI APIs · Pure Information Retrieval</p>
        </div>
      </div>
    </footer>
  );
}
