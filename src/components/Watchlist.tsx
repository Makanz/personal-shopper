'use client';

import { Product } from '@/types/product';
import ProductList from './ProductList';

interface WatchlistProps {
  products: Product[];
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  onRemoveFromWatchlist: (productId: string) => void;
  onClearWatchlist: () => void;
  isInWatchlist: (productId: string) => boolean;
}

export default function Watchlist({
  products,
  viewMode,
  onViewModeChange,
  onRemoveFromWatchlist,
  onClearWatchlist,
  isInWatchlist
}: WatchlistProps) {
  if (products.length === 0) {
    return (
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
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
        <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
          Your watchlist is empty
        </h3>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Start adding products to your watchlist by clicking the heart icon on any product.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          My Watchlist ({products.length})
        </h2>
        <button
          onClick={onClearWatchlist}
          className="px-4 py-2 text-sm text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 border border-red-600 dark:border-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          Clear All
        </button>
      </div>

      <ProductList
        products={products}
        viewMode={viewMode}
        onViewModeChange={onViewModeChange}
        onRemoveFromWatchlist={onRemoveFromWatchlist}
        isInWatchlist={isInWatchlist}
      />
    </div>
  );
}
