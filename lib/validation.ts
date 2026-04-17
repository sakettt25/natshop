/**
 * Validation utilities for form inputs and API data
 */

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

/**
 * Validate URL format
 */
export function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate email format
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate product title
 */
export function validateTitle(title: string): boolean {
  return title.trim().length >= 3 && title.trim().length <= 500;
}

/**
 * Validate price value
 */
export function validatePrice(price: any): boolean {
  const priceNum = parseFloat(price);
  return !isNaN(priceNum) && priceNum >= 0;
}

/**
 * Sanitize user input to prevent XSS
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, 500);
}

/**
 * Validate add to cart form data
 */
export function validateAddToCartForm(data: any): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data.url || !validateUrl(data.url)) {
    errors.url = 'Please provide a valid URL';
  }

  if (data.title && !validateTitle(data.title)) {
    errors.title = 'Title must be between 3 and 500 characters';
  }

  if (data.price && !validatePrice(data.price)) {
    errors.price = 'Please provide a valid price';
  }

  if (data.image && !validateUrl(data.image)) {
    errors.image = 'Please provide a valid image URL';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Format price for display
 */
export function formatPrice(price: number, currency: string = '₹'): string {
  return `${currency}${price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

/**
 * Format date for display
 */
export function formatDate(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Get platform name from URL
 */
export function getPlatformFromUrl(url: string): string {
  const urlLower = url.toLowerCase();
  if (urlLower.includes('amazon')) return 'amazon';
  if (urlLower.includes('flipkart')) return 'flipkart';
  if (urlLower.includes('myntra')) return 'myntra';
  if (urlLower.includes('nykaa')) return 'nykaa';
  if (urlLower.includes('ajio')) return 'ajio';
  return 'other';
}

/**
 * Extract domain from URL
 */
export function extractDomain(url: string): string {
  try {
    const { hostname } = new URL(url);
    return hostname.replace('www.', '');
  } catch {
    return 'unknown';
  }
}
