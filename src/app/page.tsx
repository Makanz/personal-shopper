'use client';

import { useState, useEffect } from 'react';
import SearchBar from '@/components/SearchBar';
import ProductList from '@/components/ProductList';
import SourceSelector from '@/components/SourceSelector';
import Watchlist from '@/components/Watchlist';
import { Product, SearchResponse, Source } from '@/types/product';
import { useWatchlist } from '@/hooks/useWatchlist';

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedSources, setSelectedSources] = useState<Source[]>(['tradera', 'blocket']);
  const [currentView, setCurrentView] = useState<'search' | 'watchlist'>('search');

  const { watchlist, addToWatchlist, removeFromWatchlist, isInWatchlist, clearWatchlist } = useWatchlist();

  // Pool of all possible search suggestions
  const allSuggestions = [
    'iPhone', 'MacBook', 'PS5', 'Nintendo Switch', 'Camera', 'Bicycle',
    'Gaming PC', 'Headphones', 'Smartwatch', 'Tablet', 'Laptop',
    'Xbox', 'PlayStation', 'Drone', 'E-scooter', 'Monitor',
    'Keyboard', 'Mouse', 'Graphics Card', 'SSD'
  ];

  // Randomly select 6 suggestions on component mount (client-side only)
  const [randomSuggestions, setRandomSuggestions] = useState<string[]>([]);

  useEffect(() => {
    // Only randomize on the client side after mount
    const shuffled = [...allSuggestions].sort(() => Math.random() - 0.5);
    setRandomSuggestions(shuffled.slice(0, 6));

    // Load search history from localStorage
    setSearchHistory(getSearchHistory());
  }, []);

  const handleSearch = async (query: string) => {
    setLoading(true);
    setError('');
    setHasSearched(true);

    // Save to search history
    saveSearchToHistory(query);

    try {
      const sourcesParam = selectedSources.join(',');
      const response = await fetch(`/api/search?query=${encodeURIComponent(query)}&sources=${sourcesParam}`);
      const result: SearchResponse = await response.json();

      if (result.success && result.data) {
        setProducts(result.data);
        if (result.data.length === 0) {
          setError('No products found. Try a different search term.');
        }
      } else {
        setError(result.error || 'Failed to search products');
        setProducts([]);
      }
    } catch (err) {
      setError('Failed to search products. Please try again.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const saveSearchToHistory = (query: string) => {
    try {
      const history = getSearchHistory();
      // Remove query if it already exists
      const filtered = history.filter(item => item.toLowerCase() !== query.toLowerCase());
      // Add to the beginning of the array
      const updated = [query, ...filtered].slice(0, 10); // Keep last 10 searches
      localStorage.setItem('searchHistory', JSON.stringify(updated));
      setSearchHistory(updated);
    } catch (error) {
      // Silently fail if localStorage is not available
      console.error('Failed to save search history:', error);
    }
  };

  const getSearchHistory = (): string[] => {
    try {
      const history = localStorage.getItem('searchHistory');
      return history ? JSON.parse(history) : [];
    } catch (error) {
      return [];
    }
  };

  const clearSearchHistory = () => {
    try {
      localStorage.removeItem('searchHistory');
      setSearchHistory([]);
    } catch (error) {
      console.error('Failed to clear search history:', error);
    }
  };

  return (
    <div className="min-h-screen p-8 pb-20 sm:p-20">
      <main className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-4 text-center">Personal Shopper</h1>
        <p className="text-center mb-8 text-gray-600 dark:text-gray-400">
          Find the best prices on Swedish marketplaces
        </p>

        {/* View navigation */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex rounded-lg border border-gray-300 dark:border-gray-600 p-1">
            <button
              onClick={() => setCurrentView('search')}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                currentView === 'search'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              Search
            </button>
            <button
              onClick={() => setCurrentView('watchlist')}
              className={`px-6 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                currentView === 'watchlist'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <svg
                className="w-5 h-5"
                fill={currentView === 'watchlist' ? 'currentColor' : 'none'}
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
              Watchlist {watchlist.length > 0 && `(${watchlist.length})`}
            </button>
          </div>
        </div>

        {/* Search View */}
        {currentView === 'search' && (
          <>
            {/* Source selector */}
            <div className="mb-6 flex justify-center">
              <SourceSelector
                selectedSources={selectedSources}
                onSourcesChange={setSelectedSources}
              />
            </div>

            {/* Search bar */}
            <SearchBar
              onSearch={handleSearch}
              loading={loading}
              searchHistory={searchHistory}
              onClearHistory={clearSearchHistory}
            />

        {/* Loading indicator */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">
              Searching {selectedSources.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' and ')}...
            </p>
          </div>
        )}

        {/* Error message */}
        {error && !loading && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-8 max-w-3xl mx-auto">
            {error}
          </div>
        )}

        {/* Results */}
        {!loading && hasSearched && !error && products.length === 0 && (
          <div className="text-center py-12">
            <svg
              className="mx-auto h-16 w-16 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="mt-4 text-gray-600 dark:text-gray-400">No products found</p>
          </div>
        )}

            {!loading && products.length > 0 && (
              <ProductList
                products={products}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                onAddToWatchlist={addToWatchlist}
                onRemoveFromWatchlist={removeFromWatchlist}
                isInWatchlist={isInWatchlist}
              />
            )}

            {/* Initial state - show example searches */}
            {!hasSearched && (
              <div className="max-w-3xl mx-auto mt-12">
                <h2 className="text-xl font-semibold mb-4 text-center">Try searching for:</h2>
                <div className="flex flex-wrap gap-2 justify-center">
                  {randomSuggestions.map((example) => (
                    <button
                      key={example}
                      onClick={() => handleSearch(example)}
                      className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Watchlist View */}
        {currentView === 'watchlist' && (
          <Watchlist
            products={watchlist}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            onRemoveFromWatchlist={removeFromWatchlist}
            onClearWatchlist={clearWatchlist}
            isInWatchlist={isInWatchlist}
          />
        )}
      </main>
    </div>
  );
}
