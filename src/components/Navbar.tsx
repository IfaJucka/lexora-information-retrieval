import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useLexora } from '../context/LexoraContext';
import type { AppPage } from '../types/retrieval';
import { LexoraLogo } from './LexoraLogo';

const NAV_ITEMS: ReadonlyArray<{ page: AppPage; label: string }> = [
  { page: 'home', label: 'Home' },
  { page: 'explore', label: 'Explore' },
  { page: 'how-it-works', label: 'How It Works' },
  { page: 'about', label: 'About' },
];

export function Navbar() {
  const { activePage, navigate, theme, toggleTheme, searchResponse } = useLexora();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: AppPage) => {
    navigate(page);
    setMobileOpen(false);
  };

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:h-[4.25rem] sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="shrink-0 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon"
          aria-label="Lexora Home"
        >
          <LexoraLogo size="md" />
        </button>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map(({ page, label }) => {
            const isActive =
              activePage === page || (page === 'home' && activePage === 'results');
            return (
              <button
                key={page}
                type="button"
                onClick={() => handleNav(page)}
                className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon ${
                  isActive
                    ? 'text-maroon'
                    : 'text-muted hover:bg-surface/70 hover:text-ink'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3.5 bottom-1 h-[1.5px] rounded-full bg-maroon"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          {searchResponse && activePage !== 'results' && (
            <button
              type="button"
              onClick={() => handleNav('results')}
              className="hidden items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-maroon transition-colors hover:border-maroon/40 hover:bg-surface sm:inline-flex"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              Latest Results ({searchResponse.results.length})
            </button>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            title={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-ink transition-colors hover:border-maroon/40 hover:text-maroon focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon sm:h-9 sm:w-9"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="lexora-mobile-nav"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-ink transition-colors hover:border-maroon/40 md:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer with viewport-level backdrop */}
      {mobileOpen && (
        <>
          {typeof document !== 'undefined' &&
            createPortal(
              <div
                aria-hidden="true"
                onClick={() => setMobileOpen(false)}
                className="fixed inset-x-0 top-16 bottom-0 z-30 bg-[#1a1513]/40 backdrop-blur-[1px] md:hidden"
              />,
              document.body,
            )}
          <nav
            id="lexora-mobile-nav"
            aria-label="Mobile navigation"
            className="relative z-40 border-t border-border bg-card px-4 py-3 shadow-lg md:hidden"
          >
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map(({ page, label }) => {
                const isActive =
                  activePage === page || (page === 'home' && activePage === 'results');
                return (
                  <button
                    key={page}
                    type="button"
                    onClick={() => handleNav(page)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-[0.95rem] font-medium transition-colors ${
                      isActive
                        ? 'bg-maroon-soft text-maroon'
                        : 'text-ink hover:bg-surface/70'
                    }`}
                  >
                    <span>{label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-maroon"
                      />
                    )}
                  </button>
                );
              })}
              {searchResponse && (
                <button
                  type="button"
                  onClick={() => handleNav('results')}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface/65 px-4 py-3 text-sm font-medium text-maroon transition-colors hover:bg-surface"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  View Latest Results ({searchResponse.results.length})
                </button>
              )}
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
