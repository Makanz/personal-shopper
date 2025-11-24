'use client';

import { Product } from '@/types/product';
import { useState, useMemo } from 'react';

interface ProductListProps {
  products: Product[];
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  onAddToWatchlist?: (product: Product) => void;
  onRemoveFromWatchlist?: (productId: string) => void;
  isInWatchlist?: (productId: string) => boolean;
}

type SortOption = 'price-asc' | 'price-desc' | 'relevance';

export default function ProductList({
  products,
  viewMode,
  onViewModeChange,
  onAddToWatchlist,
  onRemoveFromWatchlist,
  isInWatchlist
}: ProductListProps) {
  const [sortBy, setSortBy] = useState<SortOption>('relevance');

  const handleWatchlistToggle = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();

    if (isInWatchlist && isInWatchlist(product.id)) {
      onRemoveFromWatchlist?.(product.id);
    } else {
      onAddToWatchlist?.(product);
    }
  };

  // Sort products based on selected option
  const sortedProducts = useMemo(() => {
    const sorted = [...products];

    switch (sortBy) {
      case 'price-asc':
        return sorted.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return sorted.sort((a, b) => b.price - a.price);
      case 'relevance':
      default:
        return sorted; // Keep original order (Tradera's relevance)
    }
  }, [products, sortBy]);

  if (products.length === 0) {
    return null;
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Sort controls and view toggle */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-gray-600 dark:text-gray-400">
          Found {products.length} {products.length === 1 ? 'product' : 'products'}
        </p>
        <div className="flex items-center gap-4">
          {/* View toggle buttons */}
          <div className="flex items-center gap-2 border border-gray-300 dark:border-gray-600 rounded-lg p-1">
            <button
              onClick={() => onViewModeChange('grid')}
              className={`p-2 rounded transition-colors ${
                viewMode === 'grid'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
              title="Grid view"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => onViewModeChange('list')}
              className={`p-2 rounded transition-colors ${
                viewMode === 'list'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
              title="List view"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>

          {/* Sort dropdown */}
          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="text-sm text-gray-600 dark:text-gray-400">
              Sort by:
            </label>
            <select
              id="sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-2 border border-gray-300 rounded-lg dark:bg-gray-800 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-blue-500"
            >
              <option value="relevance">Relevance</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedProducts.map((product) => (
            <a
              key={product.id}
              href={product.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500"
            >
              {/* Product image */}
              <div className="aspect-square bg-gray-100 dark:bg-gray-700 relative">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <svg
                      className="w-16 h-16"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                )}
                {/* Watchlist button */}
                {onAddToWatchlist && isInWatchlist && (
                  <button
                    onClick={(e) => handleWatchlistToggle(e, product)}
                    className="absolute top-2 left-2 p-2 bg-white dark:bg-gray-800 rounded-full shadow-md hover:scale-110 transition-transform"
                    title={isInWatchlist(product.id) ? 'Remove from watchlist' : 'Add to watchlist'}
                  >
                    <svg
                      className="w-5 h-5"
                      fill={isInWatchlist(product.id) ? 'currentColor' : 'none'}
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      style={{ color: isInWatchlist(product.id) ? '#ef4444' : 'currentColor' }}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                      />
                    </svg>
                  </button>
                )}
                {/* Source badge */}
                <div className={`absolute top-2 right-2 text-white text-xs font-semibold px-2 py-1 rounded ${
                  product.source === 'tradera' ? 'bg-yellow-500' : 'bg-red-500'
                }`}>
                  {product.source === 'tradera' ? 'Tradera' : 'Blocket'}
                </div>
              </div>

              {/* Product details */}
              <div className="p-4">
                <h3 className="font-semibold text-lg mb-2 line-clamp-2 text-gray-900 dark:text-white">
                  {product.title}
                </h3>

                {/* Price */}
                <div className="mb-2">
                  {product.price > 0 ? (
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {product.price.toLocaleString('sv-SE')} {product.currency}
                    </p>
                  ) : (
                    <p className="text-lg text-gray-500 dark:text-gray-400">
                      Price not available
                    </p>
                  )}
                </div>

                {/* Additional info */}
                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                  {product.bids !== undefined && (
                    <span>{product.bids} {product.bids === 1 ? 'bid' : 'bids'}</span>
                  )}
                  {product.endDate && (
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {product.endDate}
                    </span>
                  )}
                </div>
              </div>
            </a>
          ))}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          {sortedProducts.map((product) => (
            <a
              key={product.id}
              href={product.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-500 flex"
            >
              {/* Product image */}
              <div className="w-48 h-48 flex-shrink-0 bg-gray-100 dark:bg-gray-700 relative">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <svg
                      className="w-16 h-16"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                )}
                {/* Watchlist button */}
                {onAddToWatchlist && isInWatchlist && (
                  <button
                    onClick={(e) => handleWatchlistToggle(e, product)}
                    className="absolute top-2 left-2 p-2 bg-white dark:bg-gray-800 rounded-full shadow-md hover:scale-110 transition-transform"
                    title={isInWatchlist(product.id) ? 'Remove from watchlist' : 'Add to watchlist'}
                  >
                    <svg
                      className="w-5 h-5"
                      fill={isInWatchlist(product.id) ? 'currentColor' : 'none'}
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      style={{ color: isInWatchlist(product.id) ? '#ef4444' : 'currentColor' }}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                      />
                    </svg>
                  </button>
                )}
                {/* Source badge */}
                <div className={`absolute top-2 right-2 text-white text-xs font-semibold px-2 py-1 rounded ${
                  product.source === 'tradera' ? 'bg-yellow-500' : 'bg-red-500'
                }`}>
                  {product.source === 'tradera' ? 'Tradera' : 'Blocket'}
                </div>
              </div>

              {/* Product details */}
              <div className="p-4 flex-1 flex flex-col justify-center">
                <h3 className="font-semibold text-xl mb-3 text-gray-900 dark:text-white">
                  {product.title}
                </h3>

                {/* Price */}
                <div className="mb-3">
                  {product.price > 0 ? (
                    <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                      {product.price.toLocaleString('sv-SE')} {product.currency}
                    </p>
                  ) : (
                    <p className="text-lg text-gray-500 dark:text-gray-400">
                      Price not available
                    </p>
                  )}
                </div>

                {/* Additional info */}
                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                  {product.bids !== undefined && (
                    <span>{product.bids} {product.bids === 1 ? 'bid' : 'bids'}</span>
                  )}
                  {product.endDate && (
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {product.endDate}
                    </span>
                  )}
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
