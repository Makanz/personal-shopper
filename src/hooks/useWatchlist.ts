import { useState, useEffect } from 'react';
import { Product } from '@/types/product';

const WATCHLIST_STORAGE_KEY = 'productWatchlist';

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState<Product[]>([]);

  // Load watchlist from localStorage on mount
  useEffect(() => {
    loadWatchlist();
  }, []);

  const loadWatchlist = () => {
    try {
      const stored = localStorage.getItem(WATCHLIST_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Product[];
        setWatchlist(parsed);
      }
    } catch (error) {
      console.error('Failed to load watchlist:', error);
    }
  };

  const saveToStorage = (products: Product[]) => {
    try {
      localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(products));
    } catch (error) {
      console.error('Failed to save watchlist:', error);
    }
  };

  const addToWatchlist = (product: Product) => {
    setWatchlist((prev) => {
      // Check if product already exists
      if (prev.some((p) => p.id === product.id)) {
        return prev;
      }
      const updated = [...prev, product];
      saveToStorage(updated);
      return updated;
    });
  };

  const removeFromWatchlist = (productId: string) => {
    setWatchlist((prev) => {
      const updated = prev.filter((p) => p.id !== productId);
      saveToStorage(updated);
      return updated;
    });
  };

  const isInWatchlist = (productId: string): boolean => {
    return watchlist.some((p) => p.id === productId);
  };

  const clearWatchlist = () => {
    try {
      localStorage.removeItem(WATCHLIST_STORAGE_KEY);
      setWatchlist([]);
    } catch (error) {
      console.error('Failed to clear watchlist:', error);
    }
  };

  return {
    watchlist,
    addToWatchlist,
    removeFromWatchlist,
    isInWatchlist,
    clearWatchlist,
  };
}
