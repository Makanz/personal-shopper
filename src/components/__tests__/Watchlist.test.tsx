/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent } from '@testing-library/react';
import Watchlist from '../Watchlist';
import { Product } from '@/types/product';

const mockProducts: Product[] = [
  {
    id: 'test-1',
    title: 'Test Product 1',
    price: 100,
    currency: 'SEK',
    imageUrl: 'https://example.com/image1.jpg',
    url: 'https://example.com/product1',
    source: 'tradera',
  },
  {
    id: 'test-2',
    title: 'Test Product 2',
    price: 200,
    currency: 'SEK',
    imageUrl: 'https://example.com/image2.jpg',
    url: 'https://example.com/product2',
    source: 'blocket',
  },
];

describe('Watchlist', () => {
  const mockOnViewModeChange = jest.fn();
  const mockOnRemoveFromWatchlist = jest.fn();
  const mockOnClearWatchlist = jest.fn();
  const mockIsInWatchlist = jest.fn(() => true);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render empty state when watchlist is empty', () => {
    render(
      <Watchlist
        products={[]}
        viewMode="grid"
        onViewModeChange={mockOnViewModeChange}
        onRemoveFromWatchlist={mockOnRemoveFromWatchlist}
        onClearWatchlist={mockOnClearWatchlist}
        isInWatchlist={mockIsInWatchlist}
      />
    );

    expect(screen.getByText('Your watchlist is empty')).toBeInTheDocument();
    expect(
      screen.getByText(/Start adding products to your watchlist/)
    ).toBeInTheDocument();
  });

  it('should render products when watchlist has items', () => {
    render(
      <Watchlist
        products={mockProducts}
        viewMode="grid"
        onViewModeChange={mockOnViewModeChange}
        onRemoveFromWatchlist={mockOnRemoveFromWatchlist}
        onClearWatchlist={mockOnClearWatchlist}
        isInWatchlist={mockIsInWatchlist}
      />
    );

    expect(screen.getByText('My Watchlist (2)')).toBeInTheDocument();
    expect(screen.getByText('Test Product 1')).toBeInTheDocument();
    expect(screen.getByText('Test Product 2')).toBeInTheDocument();
  });

  it('should render Clear All button when watchlist has items', () => {
    render(
      <Watchlist
        products={mockProducts}
        viewMode="grid"
        onViewModeChange={mockOnViewModeChange}
        onRemoveFromWatchlist={mockOnRemoveFromWatchlist}
        onClearWatchlist={mockOnClearWatchlist}
        isInWatchlist={mockIsInWatchlist}
      />
    );

    const clearButton = screen.getByText('Clear All');
    expect(clearButton).toBeInTheDocument();
  });

  it('should call onClearWatchlist when Clear All is clicked', () => {
    render(
      <Watchlist
        products={mockProducts}
        viewMode="grid"
        onViewModeChange={mockOnViewModeChange}
        onRemoveFromWatchlist={mockOnRemoveFromWatchlist}
        onClearWatchlist={mockOnClearWatchlist}
        isInWatchlist={mockIsInWatchlist}
      />
    );

    const clearButton = screen.getByText('Clear All');
    fireEvent.click(clearButton);

    expect(mockOnClearWatchlist).toHaveBeenCalledTimes(1);
  });

  it('should display correct product count in header', () => {
    render(
      <Watchlist
        products={mockProducts}
        viewMode="grid"
        onViewModeChange={mockOnViewModeChange}
        onRemoveFromWatchlist={mockOnRemoveFromWatchlist}
        onClearWatchlist={mockOnClearWatchlist}
        isInWatchlist={mockIsInWatchlist}
      />
    );

    expect(screen.getByText('My Watchlist (2)')).toBeInTheDocument();
  });

  it('should render products with correct prices', () => {
    render(
      <Watchlist
        products={mockProducts}
        viewMode="grid"
        onViewModeChange={mockOnViewModeChange}
        onRemoveFromWatchlist={mockOnRemoveFromWatchlist}
        onClearWatchlist={mockOnClearWatchlist}
        isInWatchlist={mockIsInWatchlist}
      />
    );

    expect(screen.getByText('100 SEK')).toBeInTheDocument();
    expect(screen.getByText('200 SEK')).toBeInTheDocument();
  });
});
