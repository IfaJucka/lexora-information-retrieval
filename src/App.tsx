import { useCallback, useState } from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ErrorState, LoadingState } from './components/StatusViews';
import { LexoraProvider, useLexora } from './context/LexoraContext';
import { AboutPage } from './pages/AboutPage';
import { ExplorePage } from './pages/ExplorePage';
import { HomePage } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { SearchResultsPage } from './pages/SearchResultsPage';

function LexoraShell() {
  const { activePage, navigate, isLoading, loadError, retryLoad } = useLexora();
  const [pendingCategory, setPendingCategory] = useState<string>('All');

  const handleSelectCategory = useCallback(
    (category: string) => {
      setPendingCategory(category);
      navigate('explore');
    },
    [navigate],
  );

  const handleCategoryConsumed = useCallback(() => {
    setPendingCategory('All');
  }, []);

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-bg text-ink transition-colors">
      <Navbar />

      <main className="min-w-0 flex-1">
        {isLoading ? (
          <LoadingState />
        ) : loadError ? (
          <ErrorState message={loadError} onRetry={retryLoad} />
        ) : activePage === 'home' ? (
          <HomePage onSelectCategory={handleSelectCategory} />
        ) : activePage === 'results' ? (
          <SearchResultsPage />
        ) : activePage === 'explore' ? (
          <ExplorePage
            initialCategory={pendingCategory}
            onCategoryConsumed={handleCategoryConsumed}
          />
        ) : activePage === 'how-it-works' ? (
          <HowItWorksPage />
        ) : (
          <AboutPage />
        )}
      </main>

      <Footer />
    </div>
  );
}

export function App() {
  return (
    <LexoraProvider>
      <LexoraShell />
    </LexoraProvider>
  );
}

export default App;
