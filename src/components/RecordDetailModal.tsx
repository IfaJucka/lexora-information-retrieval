import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FileCode2, Search, Tag, X } from 'lucide-react';
import type { KnowledgeRecord } from '../types/retrieval';

interface RecordDetailModalProps {
  record: KnowledgeRecord | null;
  onClose: () => void;
  onSearchRelated: (query: string) => void;
}

export function RecordDetailModal({
  record,
  onClose,
  onSearchRelated,
}: RecordDetailModalProps) {
  useEffect(() => {
    if (!record) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [record, onClose]);

  if (!record) {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1a1513]/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lexora-record-modal-title"
      onClick={onClose}
    >
      <div
        className="editorial-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl p-5 pb-7 sm:max-h-[88vh] sm:rounded-2xl sm:p-8 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-4 h-1 w-10 rounded-full bg-border sm:hidden"
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close record details"
          className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-bg text-muted transition-colors hover:border-maroon/40 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon sm:h-9 sm:w-9"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex flex-wrap items-center gap-2 pr-12">
          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-bg px-2.5 py-1 font-mono text-xs text-muted">
            <FileCode2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {record.id}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-terracotta-soft px-2.5 py-1 text-xs font-medium text-terracotta">
            <Tag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {record.category}
          </span>
        </div>

        <h2
          id="lexora-record-modal-title"
          className="mt-4 break-words font-serif text-xl font-semibold leading-snug text-ink sm:mt-5 sm:text-[1.75rem]"
        >
          {record.question}
        </h2>

        <div className="my-4 h-px w-full bg-border sm:my-5" />

        <p className="break-words text-[0.95rem] leading-[1.75] text-ink/90 sm:text-[0.98rem]">
          {record.answer}
        </p>

        <div className="mt-6">
          <h3 className="font-sans text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-muted">
            Indexed Keywords
          </h3>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {record.keywords.map((kw) => (
              <span
                key={kw}
                className="rounded-md border border-border bg-bg px-2.5 py-1 text-xs text-ink"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-7 flex flex-col-reverse gap-2.5 border-t border-border pt-5 sm:mt-8 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-border px-4 py-3 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink sm:order-2 sm:w-auto sm:py-2.5"
          >
            Close
          </button>

          <button
            type="button"
            onClick={() => {
              onSearchRelated(record.question);
              onClose();
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#542C2A] px-4 py-3 text-sm font-medium text-[#FFFCF6] transition-colors hover:bg-[#3F201E] dark:bg-[#7D3B38] sm:order-1 sm:w-auto sm:py-2.5"
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            Find similar via TF-IDF
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
