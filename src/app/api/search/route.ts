import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { Product, SearchResponse, Source } from '@/types/product';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('query');

    if (!query || query.trim() === '') {
      return NextResponse.json<SearchResponse>({
        success: false,
        error: 'Search query is required',
      }, { status: 400 });
    }

    // Parse sources parameter, default to all sources if not specified
    const sourcesParam = searchParams.get('sources');
    const selectedSources: Source[] = sourcesParam
      ? sourcesParam.split(',').filter(s => s === 'tradera' || s === 'blocket') as Source[]
      : ['tradera', 'blocket'];

    // Build array of promises for selected sources
    const scrapePromises: Promise<Product[]>[] = [];

    if (selectedSources.includes('tradera')) {
      scrapePromises.push(scrapeTradera(query));
    }

    if (selectedSources.includes('blocket')) {
      scrapePromises.push(scrapeBlocket(query));
    }

    // Execute all selected scrapers in parallel
    const results = await Promise.all(scrapePromises);
    const allProducts = results.flat();

    return NextResponse.json<SearchResponse>({
      success: true,
      data: allProducts,
      count: allProducts.length,
    });
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json<SearchResponse>({
      success: false,
      error: 'Failed to search products. Please try again.',
    }, { status: 500 });
  }
}

async function scrapeTradera(query: string): Promise<Product[]> {
  try {
    // Encode query for URL
    const encodedQuery = encodeURIComponent(query);
    const url = `https://www.tradera.com/search?q=${encodedQuery}`;

    // Fetch the search results page
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'sv-SE,sv;q=0.9,en-US;q=0.8,en;q=0.7',
      },
      timeout: 10000,
    });

    const html = response.data;
    const $ = cheerio.load(html);
    const products: Product[] = [];

    // Parse search results
    // Target the actual Tradera item cards (using exact class that contains all product info)
    $('.item-card_itemCard__XpJ3C').each((index, element) => {
      try {
        const $item = $(element);

        // Extract product details using Tradera's actual CSS classes
        const title = $item.find('.item-card_textTruncateTwoLines__Bp1eQ, [class*="textTruncate"]').first().text().trim();
        const priceText = $item.find('span.text-nowrap.font-weight-bold').first().text().trim();
        const imageUrl = $item.find('img').first().attr('src') || $item.find('img').first().attr('data-src') || null;
        const relativeUrl = $item.find('a[href*="/item/"]').first().attr('href');
        const itemId = $item.attr('data-item-id') || `tradera-${index}`;

        // Parse price (remove "kr", spaces, and convert to number)
        const priceMatch = priceText.match(/[\d\s]+/);
        const price = priceMatch ? parseFloat(priceMatch[0].replace(/\s/g, '')) : 0;

        // Build absolute URL
        const absoluteUrl = relativeUrl?.startsWith('http')
          ? relativeUrl
          : `https://www.tradera.com${relativeUrl}`;

        // Extract auction end date if available (look for time patterns)
        const itemText = $item.text();
        const timeMatch = itemText.match(/\d{2}:\d{2}\s+\d{1,2}\s+\w+\s+\d{2}:\d{2}/);
        const endDateText = timeMatch ? timeMatch[0] : undefined;

        // Extract bid count if available (look for "Ledande bud" or bid patterns)
        const bidsMatch = itemText.match(/(\d+)\s+bud/i);
        const bids = bidsMatch ? parseInt(bidsMatch[1]) : undefined;

        // Only add if we have at least a title and URL
        if (title && relativeUrl) {
          products.push({
            id: itemId,
            title,
            price,
            currency: 'SEK',
            imageUrl,
            url: absoluteUrl,
            source: 'tradera',
            endDate: endDateText || undefined,
            bids,
          });
        }
      } catch (itemError) {
        console.error('Error parsing item:', itemError);
        // Continue to next item
      }
    });

    // If no products found with primary selectors, try alternative approach
    if (products.length === 0) {
      console.log('No products found with primary selectors, trying alternative approach');

      // Try to find any links that look like product links
      $('a[href*="/item/"]').each((index, element) => {
        try {
          const $link = $(element);
          const href = $link.attr('href');
          const title = $link.text().trim() || $link.find('h2, h3, .title').text().trim();

          if (title && href && !products.find(p => p.url.includes(href))) {
            products.push({
              id: `tradera-alt-${index}`,
              title,
              price: 0,
              currency: 'SEK',
              imageUrl: null,
              url: href.startsWith('http') ? href : `https://www.tradera.com${href}`,
              source: 'tradera',
            });
          }
        } catch (err) {
          // Skip this item
        }
      });
    }

    return products;
  } catch (error) {
    console.error('Tradera scraping error:', error);
    throw new Error('Failed to scrape Tradera');
  }
}

async function scrapeBlocket(query: string): Promise<Product[]> {
  try {
    // Encode query for URL
    const encodedQuery = encodeURIComponent(query);
    const url = `https://www.blocket.se/annonser/hela_sverige?q=${encodedQuery}`;

    // Fetch the search results page
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'sv-SE,sv;q=0.9,en-US;q=0.8,en;q=0.7',
      },
      timeout: 10000,
    });

    const html = response.data;
    const $ = cheerio.load(html);
    const products: Product[] = [];

    // Blocket uses JSON-LD structured data for SEO, which contains all product information
    // Look for the seoStructuredData script tag
    const structuredDataScript = $('script#seoStructuredData').html();

    if (structuredDataScript) {
      try {
        const structuredData = JSON.parse(structuredDataScript);

        // The structure has a mainEntity.itemListElement array with products
        if (structuredData.mainEntity?.itemListElement) {
          structuredData.mainEntity.itemListElement.forEach((item: any, index: number) => {
            try {
              const product = item.item;

              if (product && product.name && product.url) {
                const priceValue = parseFloat(product.offers?.price || '0');

                products.push({
                  id: product.url.split('/').pop() || `blocket-${index}`,
                  title: product.name,
                  price: priceValue,
                  currency: 'SEK',
                  imageUrl: product.image || null,
                  url: product.url,
                  source: 'blocket',
                });
              }
            } catch (itemError) {
              console.error('Error parsing Blocket structured data item:', itemError);
              // Continue to next item
            }
          });
        }
      } catch (jsonError) {
        console.error('Error parsing Blocket JSON-LD structured data:', jsonError);
      }
    }

    // If we still have no products, log for debugging
    if (products.length === 0) {
      console.log('No products found in Blocket structured data');
    }

    return products;
  } catch (error) {
    console.error('Blocket scraping error:', error);
    // Return empty array instead of throwing to allow Tradera results to still show
    return [];
  }
}
