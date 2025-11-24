/**
 * @jest-environment jsdom
 */
import { renderHook, act } from '@testing-library/react';
import { useWatchlist } from '../useWatchlist';
import { Product } from '@/types/product';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('useWatchlist', () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  const mockProduct: Product = {
    id: 'test-1',
    title: 'Test Product',
    price: 100,
    currency: 'SEK',
    imageUrl: 'https://example.com/image.jpg',
    url: 'https://example.com/product',
    source: 'tradera',
  };

  const mockProduct2: Product = {
    id: 'test-2',
    title: 'Test Product 2',
    price: 200,
    currency: 'SEK',
    imageUrl: 'https://example.com/image2.jpg',
    url: 'https://example.com/product2',
    source: 'blocket',
  };

  it('should initialize with an empty watchlist', () => {
    const { result } = renderHook(() => useWatchlist());
    expect(result.current.watchlist).toEqual([]);
  });

  it('should add a product to the watchlist', () => {
    const { result } = renderHook(() => useWatchlist());

    act(() => {
      result.current.addToWatchlist(mockProduct);
    });

    expect(result.current.watchlist).toHaveLength(1);
    expect(result.current.watchlist[0]).toEqual(mockProduct);
  });

  it('should not add duplicate products', () => {
    const { result } = renderHook(() => useWatchlist());

    act(() => {
      result.current.addToWatchlist(mockProduct);
      result.current.addToWatchlist(mockProduct);
    });

    expect(result.current.watchlist).toHaveLength(1);
  });

  it('should remove a product from the watchlist', () => {
    const { result } = renderHook(() => useWatchlist());

    act(() => {
      result.current.addToWatchlist(mockProduct);
      result.current.addToWatchlist(mockProduct2);
    });

    expect(result.current.watchlist).toHaveLength(2);

    act(() => {
      result.current.removeFromWatchlist(mockProduct.id);
    });

    expect(result.current.watchlist).toHaveLength(1);
    expect(result.current.watchlist[0].id).toBe(mockProduct2.id);
  });

  it('should check if a product is in the watchlist', () => {
    const { result } = renderHook(() => useWatchlist());

    act(() => {
      result.current.addToWatchlist(mockProduct);
    });

    expect(result.current.isInWatchlist(mockProduct.id)).toBe(true);
    expect(result.current.isInWatchlist('non-existent-id')).toBe(false);
  });

  it('should clear the watchlist', () => {
    const { result } = renderHook(() => useWatchlist());

    act(() => {
      result.current.addToWatchlist(mockProduct);
      result.current.addToWatchlist(mockProduct2);
    });

    expect(result.current.watchlist).toHaveLength(2);

    act(() => {
      result.current.clearWatchlist();
    });

    expect(result.current.watchlist).toHaveLength(0);
  });

  it('should persist watchlist to localStorage', () => {
    const { result } = renderHook(() => useWatchlist());

    act(() => {
      result.current.addToWatchlist(mockProduct);
    });

    const stored = localStorage.getItem('productWatchlist');
    expect(stored).toBeTruthy();
    const parsed = JSON.parse(stored!);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].id).toBe(mockProduct.id);
  });

  it('should load watchlist from localStorage on initialization', () => {
    // Pre-populate localStorage
    localStorage.setItem('productWatchlist', JSON.stringify([mockProduct, mockProduct2]));

    const { result } = renderHook(() => useWatchlist());

    expect(result.current.watchlist).toHaveLength(2);
    expect(result.current.watchlist[0].id).toBe(mockProduct.id);
    expect(result.current.watchlist[1].id).toBe(mockProduct2.id);
  });

  it('should handle localStorage errors gracefully', () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

    // Mock localStorage.getItem to throw an error
    const originalGetItem = localStorage.getItem;
    localStorage.getItem = jest.fn(() => {
      throw new Error('localStorage error');
    });

    const { result } = renderHook(() => useWatchlist());

    expect(result.current.watchlist).toEqual([]);
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Failed to load watchlist:',
      expect.any(Error)
    );

    localStorage.getItem = originalGetItem;
    consoleErrorSpy.mockRestore();
  });
});
