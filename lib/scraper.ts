import axios from 'axios';
import * as cheerio from 'cheerio';

export interface ScrapedMetadata {
  title: string;
  price: number | null;
  image: string | null;
  description?: string;
}

/**
 * Extract product metadata from a URL
 * Uses Open Graph meta tags and fallback to content parsing
 */
export async function scrapeProductMetadata(url: string): Promise<ScrapedMetadata> {
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
      timeout: 15000,
    });

    const $ = cheerio.load(response.data);

    // Try Open Graph meta tags first
    const ogTitle = $('meta[property="og:title"]').attr('content') || $('title').text();
    const ogImage = $('meta[property="og:image"]').attr('content');
    const ogDescription = $('meta[property="og:description"]').attr('content');

    // Extract price from common patterns
    let price: number | null = null;
    const priceRegex = /[\$₹]?\s*[\d,]+\.?\d*/;

    // Search for price in meta tags, common selectors, and text
    const priceText =
      $('meta[itemprop="price"]').attr('content') ||
      $('.price').first().text() ||
      $('[data-price]').first().attr('data-price') ||
      '';

    if (priceText) {
      const match = priceText.match(/\d+\.?\d*/);
      if (match) {
        price = parseFloat(match[0]);
      }
    }

    return {
      title: ogTitle || 'Unknown Product',
      price,
      image: ogImage || null,
      description: ogDescription,
    };
  } catch (error) {
    console.error('Error scraping metadata:', error);
    throw new Error('Failed to scrape product metadata');
  }
}

/**
 * Detect source from URL
 */
export function detectSource(url: string): string {
  const urlLower = url.toLowerCase();

  if (urlLower.includes('amazon')) return 'amazon';
  if (urlLower.includes('flipkart')) return 'flipkart';
  if (urlLower.includes('myntra')) return 'myntra';
  if (urlLower.includes('nykaa')) return 'nykaa';
  if (urlLower.includes('ajio')) return 'ajio';

  return 'other';
}
