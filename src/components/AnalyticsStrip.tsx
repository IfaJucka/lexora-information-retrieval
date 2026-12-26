import { Activity, Clock, Database, FileSearch } from 'lucide-react';
import { useLexora } from '../context/LexoraContext';
import { formatLatency } from '../services/retrievalService';

interface AnalyticsStripProps {
  compact?: boolean;
}

export function AnalyticsStrip({ compact = false }: AnalyticsStripProps) {
  const { analytics } = useLexora();

  const metrics = [
    {
      label: 'XML Records Loaded',
      value: analytics.totalRecords.toString(),
      icon: Database,
      sublabel: 'Structured entries',
    },
    {
      label: 'Session Searches',
      value: analytics.totalSearches.toString(),
      icon: Activity,
      sublabel: 'Queries executed',
    },
    {
      label: 'Latest Results',
      value:
        analytics.latestResultCount === null
          ? '—'
          : analytics.latestResultCount.toString(),
      icon: FileSearch,
      sublabel: 'Above threshold',
    },
    {
      label: 'Avg. Response Time',
      value:
        analytics.averageResponseTimeMs === null
          ? '—'
          : formatLatency(analytics.averageResponseTimeMs),
      icon: Clock,
      sublabel: 'Client-side TF-IDF',
    },
  ];

  return (
    <section
      aria-label="Live retrieval session analytics"
      className={`editorial-card rounded-2xl ${compact ? 'p-4 sm:p-5' : 'p-4 sm:p-6'}`}
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-sans text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted">
          Live Session Analytics
        </h2>
        <span className="inline-flex items-center gap-1.5 text-[0.72rem] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-terracotta" aria-hidden="true" />
          Real-time metrics
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {metrics.map(({ label, value, icon: Icon, sublabel }) => (
          <div
            key={label}
            className="flex items-start gap-3 rounded-xl border border-border/60 bg-bg/50 p-3 lg:rounded-none lg:border-0 lg:border-l lg:border-border lg:bg-transparent lg:p-0 lg:pl-4 lg:first:border-l-0 lg:first:pl-0"
          >
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-maroon-soft text-maroon lg:h-8 lg:w-8">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-serif text-xl font-semibold leading-tight text-ink sm:text-2xl">
                {value}
              </p>
              <p className="mt-0.5 text-xs font-medium leading-snug text-ink/90">
                {label}
              </p>
              {!compact && (
                <p className="mt-0.5 text-[0.7rem] text-muted">{sublabel}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
