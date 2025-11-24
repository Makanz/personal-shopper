# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal Shopper is a Next.js 16 web application that aggregates product listings from Swedish marketplaces (Tradera and Blocket). The app uses TypeScript, React, and Tailwind CSS for the frontend, with Next.js API routes handling backend scraping logic.

## Development Commands

### Running the application
```bash
npm run dev          # Start development server (http://localhost:3000)
npm run build        # Build for production
npm start            # Run production build
```

### Testing
```bash
npm test             # Run all tests
npm test:watch       # Run tests in watch mode
npm run lint         # Lint code with Next.js linter
```

### Running a single test file
```bash
npm test -- path/to/test.test.ts
```

### Running a specific test suite or test case
```bash
npm test -- -t "test name pattern"
```

## Architecture

### Frontend Structure
- **Next.js App Router** (`src/app/`): Uses the modern app directory structure with React Server Components
- **Client Components** (`src/components/`):
  - `SearchBar.tsx`: Search input with history management (uses localStorage)
  - `ProductList.tsx`: Product grid/list display with view mode toggle
  - `SourceSelector.tsx`: Toggle buttons for selecting marketplace sources (Tradera/Blocket)
- **Main Page** (`src/app/page.tsx`): Client-side component that orchestrates search, manages state, and displays results

### Backend Structure
- **Search API** (`src/app/api/search/route.ts`): Single GET endpoint that:
  - Accepts `query` and `sources` parameters
  - Runs scrapers in parallel using `Promise.all()`
  - Combines and returns results from selected sources
  - Contains scraper functions for each marketplace:
    - `scrapeTradera()`: Uses Cheerio to parse HTML with CSS selectors
    - `scrapeBlocket()`: Parses JSON-LD structured data from `<script id="seoStructuredData">`

### Type Definitions
- **Product Interface** (`src/types/product.ts`):
  - Core product model with id, title, price, currency, imageUrl, url, source
  - Optional fields: endDate, bids, itemType (for auctions)
  - Source union type: `'tradera' | 'blocket'`
  - SearchResponse and SearchParams interfaces for API contracts

### Key Architectural Patterns
1. **Parallel Scraping**: Both marketplace scrapers run concurrently to minimize latency
2. **Fault Tolerance**: Blocket failures return empty array; Tradera failures throw (since it's primary source)
3. **Graceful Degradation**: If one scraper fails, results from other sources still display
4. **Client-Side State**: Search history stored in localStorage, source selection persisted in React state
5. **Scraper Strategies**:
   - Tradera: Direct HTML parsing with fallback selectors
   - Blocket: JSON-LD extraction (more reliable than HTML parsing)

## Testing Strategy

- Tests are located in `__tests__` directories alongside the code they test
- Uses Jest with Next.js configuration and axios-mock-adapter for HTTP mocking
- Test coverage includes:
  - API validation (missing query, empty query)
  - Both scrapers (Tradera and Blocket)
  - Error handling and fault tolerance
  - Source selection logic (individual sources and combinations)
  - Edge cases (special characters, missing prices, malformed data)

## Important Implementation Notes

### Web Scraping Considerations
- **User-Agent Headers**: Both scrapers use realistic browser user-agent strings to avoid blocks
- **Timeout**: 10-second timeout on HTTP requests to prevent hanging
- **CSS Selectors**: Tradera selectors are fragile and based on dynamic class names (e.g., `item-card_itemCard__XpJ3C`). If scraping breaks, inspect the HTML to find new selectors.
- **Blocket Reliability**: Blocket scraper uses JSON-LD structured data which is more stable than CSS selectors
- **Fallback Logic**: Tradera has alternative selector logic if primary approach finds no products

### Path Aliases
- The project uses `@/` alias for `src/` directory (configured in tsconfig.json and jest.config.ts)

### Styling
- Uses Tailwind CSS v4 with dark mode support
- Components use inline Tailwind classes (no separate CSS modules)

## Adding New Marketplace Sources

To add a new marketplace source:

1. Add the source name to the `Source` union type in `src/types/product.ts`
2. Create a new `scrapeSourceName()` function in `src/app/api/search/route.ts`
3. Add the scraper to the parallel execution logic based on source selection
4. Update `SourceSelector.tsx` to include the new source option
5. Write tests in `src/app/api/search/__tests__/route.test.ts` covering:
   - Basic scraping functionality
   - Error handling
   - Source selection integration
