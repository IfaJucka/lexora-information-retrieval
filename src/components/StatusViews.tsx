import { AlertCircle, BookOpen, RefreshCw } from 'lucide-react';
import { LexoraLogo } from './LexoraLogo';

export function LoadingState() {
  return (
    <div
      className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center"
      role="status"
      aria-live="polite"
    >
      <LexoraLogo size="lg" />
      <div className="mt-6 h-1 w-40 overflow-hidden rounded-full bg-surface">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-maroon" />
      </div>
      <p className="mt-4 text-sm text-muted">
        Parsing XML knowledge corpus and building TF-IDF index…
      </p>
    </div>
  );
}

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="editorial-card rounded-2xl p-8 sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-terracotta-soft text-terracotta">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-5 font-serif text-2xl font-semibold text-ink">
          Unable to load the XML knowledge base
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">{message}</p>
        <p className="mt-2 text-xs text-muted">
          Confirm that <code className="font-mono">public/data/knowledge.xml</code> is
          present and contains valid XML records.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#542C2A] px-5 py-2.5 text-sm font-medium text-[#FFFCF6] transition-colors hover:bg-[#3F201E] dark:bg-[#7D3B38]"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Try Again
        </button>
      </div>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="editorial-card mx-auto max-w-2xl rounded-2xl px-6 py-12 text-center sm:px-10">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-maroon-soft text-maroon">
        <BookOpen className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-serif text-xl font-semibold text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 inline-flex items-center justify-center rounded-xl border border-border bg-bg px-4 py-2 text-sm font-medium text-maroon transition-colors hover:border-maroon/40 hover:bg-surface"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
