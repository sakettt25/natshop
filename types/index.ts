// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ApiError {
  error: string;
  status: number;
  timestamp: string;
}

// Authentication Types
export interface UserSession {
  user?: {
    id?: string;
    name?: string;
    email?: string;
    image?: string;
  };
  expires: string;
}

// Cart Types
export interface CartItemDTO {
  title: string;
  price: number;
  image: string;
  productUrl: string;
  source: 'amazon' | 'flipkart' | 'myntra' | 'nykaa' | 'ajio' | 'other';
}

export interface CartItemResponse extends CartItemDTO {
  _id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

// Scraper Types
export interface ScrapedProduct {
  title: string;
  price: number | null;
  image: string | null;
  description?: string;
  source: string;
}

// Form Types
export interface AddProductFormData {
  url: string;
  title?: string;
  price?: string;
  image?: string;
  source?: string;
}

// Utility Types
export type Platform = 'amazon' | 'flipkart' | 'myntra' | 'nykaa' | 'ajio' | 'other';

export const PLATFORMS: Record<Platform, { name: string; color: string }> = {
  amazon: { name: 'Amazon', color: 'bg-orange-100 dark:bg-orange-900' },
  flipkart: { name: 'Flipkart', color: 'bg-blue-100 dark:bg-blue-900' },
  myntra: { name: 'Myntra', color: 'bg-pink-100 dark:bg-pink-900' },
  nykaa: { name: 'Nykaa', color: 'bg-purple-100 dark:bg-purple-900' },
  ajio: { name: 'AJIO', color: 'bg-green-100 dark:bg-green-900' },
  other: { name: 'Other', color: 'bg-gray-100 dark:bg-gray-800' },
};
