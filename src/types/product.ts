export interface Product {
  id: string;
  title: string;
  price: number;
  currency: string;
  imageUrl: string | null;
  url: string;
  source: 'tradera' | 'blocket';
  endDate?: string; // ISO date string for auction end time
  bids?: number;
  itemType?: 'auction' | 'buyItNow' | 'both';
}

export interface SearchResponse {
  success: boolean;
  data?: Product[];
  error?: string;
  count?: number;
}

export type Source = 'tradera' | 'blocket';

export interface SearchParams {
  query: string;
  sortBy?: 'price-asc' | 'price-desc' | 'endDate' | 'relevance';
  sources?: Source[];
}
