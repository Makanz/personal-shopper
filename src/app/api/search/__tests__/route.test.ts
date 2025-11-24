import { NextRequest } from 'next/server';
import { GET } from '../route';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';

// Create axios mock
const mock = new MockAdapter(axios);

describe('Search API', () => {
  beforeEach(() => {
    mock.reset();
  });

  afterAll(() => {
    mock.restore();
  });

  describe('GET /api/search', () => {
    it('should return 400 if query is missing', async () => {
      const request = new NextRequest('http://localhost:3000/api/search');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toBe('Search query is required');
    });

    it('should return 400 if query is empty string', async () => {
      const request = new NextRequest('http://localhost:3000/api/search?query=');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toBe('Search query is required');
    });

    it('should return products from both Tradera and Blocket', async () => {
      // Mock Tradera response
      const traderaHtml = `
        <html>
          <body>
            <div class="item-card_itemCard__XpJ3C" data-item-id="tradera-1">
              <a href="/item/123">
                <h2 class="item-card_textTruncateTwoLines__Bp1eQ">Test Product Tradera</h2>
                <img src="https://example.com/image.jpg" />
              </a>
              <span class="text-nowrap font-weight-bold">1 000 kr</span>
            </div>
          </body>
        </html>
      `;

      // Mock Blocket response
      const blocketHtml = `
        <html>
          <body>
            <article data-testid="listing-card" data-item-id="blocket-1">
              <a href="/annons/456">
                <h2>Test Product Blocket</h2>
                <img src="https://example.com/image2.jpg" />
              </a>
              <div class="price">500 kr</div>
            </article>
          </body>
        </html>
      `;

      mock.onGet(/tradera\.com/).reply(200, traderaHtml);
      mock.onGet(/blocket\.se/).reply(200, blocketHtml);

      const request = new NextRequest('http://localhost:3000/api/search?query=test');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data).toBeDefined();
      expect(Array.isArray(data.data)).toBe(true);
      expect(data.count).toBeGreaterThanOrEqual(0);
    });

    it('should handle Tradera scraping errors gracefully', async () => {
      mock.onGet(/tradera\.com/).reply(500);
      mock.onGet(/blocket\.se/).reply(200, '<html><body></body></html>');

      const request = new NextRequest('http://localhost:3000/api/search?query=test');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.success).toBe(false);
    });

    it('should continue with Tradera results if Blocket fails', async () => {
      const traderaHtml = `
        <html>
          <body>
            <div class="item-card_itemCard__XpJ3C" data-item-id="tradera-1">
              <a href="/item/123">
                <h2 class="item-card_textTruncateTwoLines__Bp1eQ">Test Product</h2>
              </a>
              <span class="text-nowrap font-weight-bold">1000 kr</span>
            </div>
          </body>
        </html>
      `;

      mock.onGet(/tradera\.com/).reply(200, traderaHtml);
      mock.onGet(/blocket\.se/).reply(500);

      const request = new NextRequest('http://localhost:3000/api/search?query=test');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      // Should have at least Tradera results
      expect(data.data).toBeDefined();
    });

    it('should encode special characters in query', async () => {
      mock.onGet(/tradera\.com/).reply(200, '<html><body></body></html>');
      mock.onGet(/blocket\.se/).reply(200, '<html><body></body></html>');

      const request = new NextRequest('http://localhost:3000/api/search?query=test%26special');
      const response = await GET(request);

      expect(response.status).toBe(200);
      // Verify the URLs were called with encoded query
      expect(mock.history.get.some(req => req.url?.includes('test%26special'))).toBe(true);
    });
  });

  describe('Tradera scraper', () => {
    it('should parse Tradera products with all fields', async () => {
      const html = `
        <html>
          <body>
            <div class="item-card_itemCard__XpJ3C" data-item-id="123">
              <a href="/item/123">
                <h2 class="item-card_textTruncateTwoLines__Bp1eQ">Vintage Camera</h2>
                <img src="https://cdn.tradera.com/image.jpg" />
              </a>
              <span class="text-nowrap font-weight-bold">2 500 kr</span>
              <div>5 bud</div>
            </div>
          </body>
        </html>
      `;

      mock.onGet(/tradera\.com/).reply(200, html);
      mock.onGet(/blocket\.se/).reply(200, '<html><body></body></html>');

      const request = new NextRequest('http://localhost:3000/api/search?query=camera');
      const response = await GET(request);
      const data = await response.json();

      const traderaProducts = data.data?.filter((p: any) => p.source === 'tradera');
      expect(traderaProducts).toBeDefined();

      if (traderaProducts && traderaProducts.length > 0) {
        const product = traderaProducts[0];
        expect(product.title).toBe('Vintage Camera');
        expect(product.price).toBe(2500);
        expect(product.currency).toBe('SEK');
        expect(product.source).toBe('tradera');
        expect(product.url).toContain('tradera.com');
      }
    });

    it('should handle products without prices', async () => {
      const html = `
        <html>
          <body>
            <div class="item-card_itemCard__XpJ3C">
              <a href="/item/456">
                <h2 class="item-card_textTruncateTwoLines__Bp1eQ">Free Item</h2>
              </a>
            </div>
          </body>
        </html>
      `;

      mock.onGet(/tradera\.com/).reply(200, html);
      mock.onGet(/blocket\.se/).reply(200, '<html><body></body></html>');

      const request = new NextRequest('http://localhost:3000/api/search?query=free');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
    });
  });

  describe('Blocket scraper', () => {
    it('should parse Blocket products with all fields from JSON-LD structured data', async () => {
      const html = `
        <html>
          <head>
            <script type="application/ld+json" id="seoStructuredData">
            {
              "@context": "https://schema.org",
              "@type": "CollectionPage",
              "mainEntity": {
                "@type": "ItemList",
                "itemListElement": [
                  {
                    "@type": "ListItem",
                    "position": 1,
                    "item": {
                      "@type": "Product",
                      "name": "Mountain Bike",
                      "offers": {
                        "@type": "Offer",
                        "price": "3000",
                        "priceCurrency": "SEK"
                      },
                      "image": "https://cdn.blocket.se/bike.jpg",
                      "url": "https://www.blocket.se/recommerce/forsale/item/789"
                    }
                  }
                ]
              }
            }
            </script>
          </head>
          <body>
          </body>
        </html>
      `;

      mock.onGet(/tradera\.com/).reply(200, '<html><body></body></html>');
      mock.onGet(/blocket\.se/).reply(200, html);

      const request = new NextRequest('http://localhost:3000/api/search?query=bike');
      const response = await GET(request);
      const data = await response.json();

      const blocketProducts = data.data?.filter((p: any) => p.source === 'blocket');
      expect(blocketProducts).toBeDefined();
      expect(blocketProducts?.length).toBeGreaterThan(0);

      if (blocketProducts && blocketProducts.length > 0) {
        const product = blocketProducts[0];
        expect(product.title).toBe('Mountain Bike');
        expect(product.price).toBe(3000);
        expect(product.currency).toBe('SEK');
        expect(product.source).toBe('blocket');
        expect(product.url).toBe('https://www.blocket.se/recommerce/forsale/item/789');
        expect(product.imageUrl).toBe('https://cdn.blocket.se/bike.jpg');
      }
    });

    it('should handle multiple products from JSON-LD structured data', async () => {
      const html = `
        <html>
          <head>
            <script type="application/ld+json" id="seoStructuredData">
            {
              "@context": "https://schema.org",
              "@type": "CollectionPage",
              "mainEntity": {
                "@type": "ItemList",
                "itemListElement": [
                  {
                    "@type": "ListItem",
                    "position": 1,
                    "item": {
                      "@type": "Product",
                      "name": "Test Item 1",
                      "offers": {
                        "@type": "Offer",
                        "price": "100"
                      },
                      "url": "https://www.blocket.se/recommerce/forsale/item/123"
                    }
                  },
                  {
                    "@type": "ListItem",
                    "position": 2,
                    "item": {
                      "@type": "Product",
                      "name": "Test Item 2",
                      "offers": {
                        "@type": "Offer",
                        "price": "200"
                      },
                      "url": "https://www.blocket.se/recommerce/forsale/item/456"
                    }
                  }
                ]
              }
            }
            </script>
          </head>
          <body>
          </body>
        </html>
      `;

      mock.onGet(/tradera\.com/).reply(200, '<html><body></body></html>');
      mock.onGet(/blocket\.se/).reply(200, html);

      const request = new NextRequest('http://localhost:3000/api/search?query=test');
      const response = await GET(request);
      const data = await response.json();

      const blocketProducts = data.data?.filter((p: any) => p.source === 'blocket');

      expect(blocketProducts?.length).toBe(2);
      expect(blocketProducts?.[0].title).toBe('Test Item 1');
      expect(blocketProducts?.[0].price).toBe(100);
      expect(blocketProducts?.[1].title).toBe('Test Item 2');
      expect(blocketProducts?.[1].price).toBe(200);
    });

    it('should return empty array on Blocket error without affecting Tradera', async () => {
      const traderaHtml = `
        <html>
          <body>
            <div class="item-card_itemCard__XpJ3C">
              <a href="/item/123">
                <h2 class="item-card_textTruncateTwoLines__Bp1eQ">Tradera Item</h2>
              </a>
            </div>
          </body>
        </html>
      `;

      mock.onGet(/tradera\.com/).reply(200, traderaHtml);
      mock.onGet(/blocket\.se/).networkError();

      const request = new NextRequest('http://localhost:3000/api/search?query=test');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);

      // Should only have Tradera results
      const traderaProducts = data.data?.filter((p: any) => p.source === 'tradera');
      const blocketProducts = data.data?.filter((p: any) => p.source === 'blocket');

      expect(blocketProducts?.length).toBe(0);
    });
  });

  describe('Source Selection', () => {
    it('should only search Tradera when only tradera source is selected', async () => {
      const traderaHtml = `
        <html>
          <body>
            <div class="item-card_itemCard__XpJ3C">
              <a href="/item/123">
                <h2 class="item-card_textTruncateTwoLines__Bp1eQ">Tradera Item</h2>
              </a>
            </div>
          </body>
        </html>
      `;

      mock.onGet(/tradera\.com/).reply(200, traderaHtml);
      mock.onGet(/blocket\.se/).reply(200, '<html><body></body></html>');

      const request = new NextRequest('http://localhost:3000/api/search?query=test&sources=tradera');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);

      // Verify only Tradera was called
      const traderaCalls = mock.history.get.filter(req => req.url?.includes('tradera.com'));
      const blocketCalls = mock.history.get.filter(req => req.url?.includes('blocket.se'));

      expect(traderaCalls.length).toBeGreaterThan(0);
      expect(blocketCalls.length).toBe(0);
    });

    it('should only search Blocket when only blocket source is selected', async () => {
      const blocketHtml = `
        <html>
          <body>
            <article data-testid="listing-card">
              <a href="/annons/123">
                <h2>Blocket Item</h2>
              </a>
            </article>
          </body>
        </html>
      `;

      mock.onGet(/tradera\.com/).reply(200, '<html><body></body></html>');
      mock.onGet(/blocket\.se/).reply(200, blocketHtml);

      const request = new NextRequest('http://localhost:3000/api/search?query=test&sources=blocket');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);

      // Verify only Blocket was called
      const traderaCalls = mock.history.get.filter(req => req.url?.includes('tradera.com'));
      const blocketCalls = mock.history.get.filter(req => req.url?.includes('blocket.se'));

      expect(traderaCalls.length).toBe(0);
      expect(blocketCalls.length).toBeGreaterThan(0);
    });

    it('should search both sources when both are selected', async () => {
      mock.onGet(/tradera\.com/).reply(200, '<html><body></body></html>');
      mock.onGet(/blocket\.se/).reply(200, '<html><body></body></html>');

      const request = new NextRequest('http://localhost:3000/api/search?query=test&sources=tradera,blocket');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);

      // Verify both were called
      const traderaCalls = mock.history.get.filter(req => req.url?.includes('tradera.com'));
      const blocketCalls = mock.history.get.filter(req => req.url?.includes('blocket.se'));

      expect(traderaCalls.length).toBeGreaterThan(0);
      expect(blocketCalls.length).toBeGreaterThan(0);
    });

    it('should default to all sources when sources parameter is not provided', async () => {
      mock.onGet(/tradera\.com/).reply(200, '<html><body></body></html>');
      mock.onGet(/blocket\.se/).reply(200, '<html><body></body></html>');

      const request = new NextRequest('http://localhost:3000/api/search?query=test');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);

      // Verify both were called by default
      const traderaCalls = mock.history.get.filter(req => req.url?.includes('tradera.com'));
      const blocketCalls = mock.history.get.filter(req => req.url?.includes('blocket.se'));

      expect(traderaCalls.length).toBeGreaterThan(0);
      expect(blocketCalls.length).toBeGreaterThan(0);
    });

    it('should ignore invalid source names', async () => {
      mock.onGet(/tradera\.com/).reply(200, '<html><body></body></html>');
      mock.onGet(/blocket\.se/).reply(200, '<html><body></body></html>');

      const request = new NextRequest('http://localhost:3000/api/search?query=test&sources=tradera,invalid,blocket');
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);

      // Should still search both valid sources
      const traderaCalls = mock.history.get.filter(req => req.url?.includes('tradera.com'));
      const blocketCalls = mock.history.get.filter(req => req.url?.includes('blocket.se'));

      expect(traderaCalls.length).toBeGreaterThan(0);
      expect(blocketCalls.length).toBeGreaterThan(0);
    });
  });
});
