import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_MIN_THRESHOLD } from '../services/retrievalService';
import { buildTFIDFIndex, type TFIDFIndex } from '../services/tfidfEngine';
import { loadKnowledgeBase } from '../services/xmlParser';
import type {
  AppPage,
  KnowledgeCorpusMetadata,
  KnowledgeRecord,
  SearchHistoryItem,
  SearchResponse,
  SessionAnalytics,
  ThemeMode,
} from '../types/retrieval';

interface LexoraContextValue {
  // Navigation
  activePage: AppPage;
  navigate: (page: AppPage) => void;

  // Theme
  theme: ThemeMode;
  toggleTheme: () => void;

  // Corpus loading state
  isLoading: boolean;
  loadError: string | null;
  retryLoad: () => void;
  metadata: KnowledgeCorpusMetadata | null;
  records: KnowledgeRecord[];
  index: TFIDFIndex | null;

  // Search state
  currentQuery: string;
  setCurrentQuery: (value: string) => void;
  minThreshold: number;
  setMinThreshold: (value: number) => void;
  searchResponse: SearchResponse | null;
  executeSearch: (query: string, options?: { navigateToResults?: boolean; thresholdOverride?: number }) => void;
  clearSearch: () => void;

  // Session analytics & history
  history: SearchHistoryItem[];
  clearHistory: () => void;
  analytics: SessionAnalytics;
}

const LexoraContext = createContext<LexoraContextValue | undefined>(undefined);

const VALID_PAGES: readonly AppPage[] = [
  'home',
  'results',
  'explore',
  'how-it-works',
  'about',
];

function getInitialPage(): AppPage {
  if (typeof window === 'undefined') {
    return 'home';
  }
  const hash = window.location.hash.replace(/^#\/?/, '').trim() as AppPage;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') {
    return 'light';
  }
  try {
    const stored = window.localStorage.getItem('lexora-theme');
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

export function LexoraProvider({ children }: { children: ReactNode }) {
  const [activePage, setActivePage] = useState<AppPage>(getInitialPage);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<KnowledgeCorpusMetadata | null>(null);
  const [records, setRecords] = useState<KnowledgeRecord[]>([]);
  const [index, setIndex] = useState<TFIDFIndex | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  const [currentQuery, setCurrentQuery] = useState('');
  const [minThreshold, setMinThresholdState] = useState(DEFAULT_MIN_THRESHOLD);
  const [searchResponse, setSearchResponse] = useState<SearchResponse | null>(null);

  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [totalSearches, setTotalSearches] = useState(0);
  const [totalResponseTimeMs, setTotalResponseTimeMs] = useState(0);

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('lexora-theme', theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  // Keep hash routing synced for back/forward buttons
  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getInitialPage());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Load and index XML knowledge base on mount or retry
  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);

    loadKnowledgeBase()
      .then((parsed) => {
        if (cancelled) return;
        const builtIndex = buildTFIDFIndex(parsed.records);
        setMetadata(parsed.metadata);
        setRecords(parsed.records);
        setIndex(builtIndex);
        setIsLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        const message =
          err instanceof Error
            ? err.message
            : 'An unexpected error occurred while loading the XML dataset.';
        setLoadError(message);
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  const retryLoad = useCallback(() => {
    setLoadAttempt((n) => n + 1);
  }, []);

  const navigate = useCallback((page: AppPage) => {
    setActivePage(page);
    if (typeof window !== 'undefined') {
      const targetHash = page === 'home' ? '#/' : `#/${page}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const executeSearch = useCallback(
    (
      query: string,
      options?: { navigateToResults?: boolean; thresholdOverride?: number },
    ) => {
      const trimmed = query.trim();
      setCurrentQuery(trimmed);

      if (!index) {
        if (options?.navigateToResults !== false) {
          navigate('results');
        }
        return;
      }

      if (!trimmed) {
        setSearchResponse(null);
        if (options?.navigateToResults !== false) {
          navigate('results');
        }
        return;
      }

      const activeThreshold = options?.thresholdOverride ?? minThreshold;
      const response = index.search(trimmed, { minThreshold: activeThreshold });
      setSearchResponse(response);

      // Update live session analytics and history only when triggered as a user search
      if (options?.thresholdOverride === undefined) {
        setTotalSearches((prev) => prev + 1);
        setTotalResponseTimeMs((prev) => prev + response.responseTimeMs);

        const newItem: SearchHistoryItem = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          query: trimmed,
          resultCount: response.results.length,
          topSimilarity: response.results[0]?.cosineSimilarity ?? null,
          responseTimeMs: response.responseTimeMs,
          timestamp: response.timestamp,
        };

        setHistory((prev) => {
          const deduped = prev.filter(
            (item) => item.query.toLowerCase() !== trimmed.toLowerCase(),
          );
          return [newItem, ...deduped].slice(0, 8);
        });
      }

      if (options?.navigateToResults !== false) {
        navigate('results');
      }
    },
    [index, minThreshold, navigate],
  );

  const setMinThreshold = useCallback(
    (value: number) => {
      const clamped = Math.min(0.6, Math.max(0, value));
      setMinThresholdState(clamped);

      // Re-run current query immediately so threshold adjustments reflect live
      if (index && currentQuery.trim() && searchResponse) {
        const refreshed = index.search(currentQuery.trim(), { minThreshold: clamped });
        setSearchResponse(refreshed);
      }
    },
    [index, currentQuery, searchResponse],
  );

  const clearSearch = useCallback(() => {
    setCurrentQuery('');
    setSearchResponse(null);
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const analytics: SessionAnalytics = useMemo(
    () => ({
      totalRecords: records.length,
      totalSearches,
      latestResultCount: searchResponse ? searchResponse.results.length : null,
      averageResponseTimeMs:
        totalSearches > 0 ? totalResponseTimeMs / totalSearches : null,
      totalResponseTimeMs,
    }),
    [records.length, totalSearches, searchResponse, totalResponseTimeMs],
  );

  const value: LexoraContextValue = useMemo(
    () => ({
      activePage,
      navigate,
      theme,
      toggleTheme,
      isLoading,
      loadError,
      retryLoad,
      metadata,
      records,
      index,
      currentQuery,
      setCurrentQuery,
      minThreshold,
      setMinThreshold,
      searchResponse,
      executeSearch,
      clearSearch,
      history,
      clearHistory,
      analytics,
    }),
    [
      activePage,
      navigate,
      theme,
      toggleTheme,
      isLoading,
      loadError,
      retryLoad,
      metadata,
      records,
      index,
      currentQuery,
      minThreshold,
      setMinThreshold,
      searchResponse,
      executeSearch,
      clearSearch,
      history,
      clearHistory,
      analytics,
    ],
  );

  return <LexoraContext.Provider value={value}>{children}</LexoraContext.Provider>;
}

export function useLexora(): LexoraContextValue {
  const context = useContext(LexoraContext);
  if (!context) {
    throw new Error('useLexora must be used inside a LexoraProvider.');
  }
  return context;
}
