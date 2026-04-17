'use client';

import { useState, useEffect } from 'react';
import { useCartStore } from '@/lib/store';
import { validateUrl, validateTitle, validatePrice } from '@/lib/validation';
import { showToast } from './Toast';

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AddProductModal({ isOpen, onClose, onSuccess }: AddProductModalProps) {
  const [url, setUrl] = useState('');
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [manualData, setManualData] = useState({
    title: '',
    price: '',
    image: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { addToCart, isLoading, error, clearError } = useCartStore();

  // Clear form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setUrl('');
      setManualData({ title: '', price: '', image: '' });
      setErrors({});
      clearError();
    }
  }, [isOpen, clearError]);

  // Show error toast if error occurs
  useEffect(() => {
    if (error) {
      showToast(error, 'error');
    }
  }, [error]);

  const validateUrlInput = (urlInput: string): boolean => {
    if (!urlInput.trim()) {
      setErrors((prev) => ({ ...prev, url: 'URL is required' }));
      return false;
    }
    if (!validateUrl(urlInput)) {
      setErrors((prev) => ({ ...prev, url: 'Please enter a valid URL' }));
      return false;
    }
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors.url;
      return newErrors;
    });
    return true;
  };

  const validateManualForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!manualData.title.trim()) {
      newErrors.title = 'Product title is required';
    } else if (!validateTitle(manualData.title)) {
      newErrors.title = 'Title must be between 3 and 500 characters';
    }

    if (manualData.price && !validatePrice(manualData.price)) {
      newErrors.price = 'Please enter a valid price';
    }

    if (manualData.image && !validateUrl(manualData.image)) {
      newErrors.image = 'Please enter a valid image URL';
    }

    if (!url.trim()) {
      newErrors.url = 'Product URL is required';
    } else if (!validateUrl(url)) {
      newErrors.url = 'Please enter a valid product URL';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddViaUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateUrlInput(url)) return;

    setIsSubmitting(true);
    try {
      await addToCart(url);
      setUrl('');
      setErrors({});
      showToast('Product added successfully!', 'success');
      onSuccess?.();
      onClose();
    } catch (err) {
      // Error is handled by useCartStore and shown in useEffect
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateManualForm()) return;

    setIsSubmitting(true);
    try {
      await addToCart(url, {
        title: manualData.title,
        price: manualData.price ? parseFloat(manualData.price) : null,
        image: manualData.image || null,
      });

      setUrl('');
      setManualData({ title: '', price: '', image: '' });
      setErrors({});
      setShowManualEntry(false);
      showToast('Product added successfully!', 'success');
      onSuccess?.();
      onClose();
    } catch (err) {
      // Error is handled by useCartStore and shown in useEffect
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const isDisabledSubmit = isLoading || isSubmitting;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-md w-full border border-slate-200 dark:border-slate-700 overflow-hidden">
        {/* Header */}
        <div className="border-b border-slate-200 dark:border-slate-700 p-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Add Product
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {showManualEntry
              ? 'Enter product details manually'
              : 'Paste a product URL or enter details manually'}
          </p>
        </div>

        {/* Content */}
        <div className="p-6">
          {!showManualEntry ? (
            <form onSubmit={handleAddViaUrl} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Product URL *
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (errors.url) {
                      setErrors({ ...errors, url: '' });
                    }
                  }}
                  onBlur={() => validateUrlInput(url)}
                  placeholder="https://amazon.com/dp/..."
                  className={`w-full px-4 py-2 rounded-lg border ${
                    errors.url
                      ? 'border-red-400 dark:border-red-500'
                      : 'border-slate-300 dark:border-slate-600'
                  } bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50`}
                  disabled={isDisabledSubmit}
                />
                {errors.url && <p className="text-red-500 text-sm mt-1">{errors.url}</p>}
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isDisabledSubmit || !url.trim()}
                  className="flex-1 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isDisabledSubmit ? 'Adding...' : 'Add to Cart'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowManualEntry(true);
                    setErrors({});
                  }}
                  disabled={isDisabledSubmit}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Manual
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleAddManual} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Product Title *
                </label>
                <input
                  type="text"
                  value={manualData.title}
                  onChange={(e) => {
                    setManualData({ ...manualData, title: e.target.value });
                    if (errors.title) {
                      setErrors({ ...errors, title: '' });
                    }
                  }}
                  placeholder="Enter product name"
                  className={`w-full px-4 py-2 rounded-lg border ${
                    errors.title
                      ? 'border-red-400 dark:border-red-500'
                      : 'border-slate-300 dark:border-slate-600'
                  } bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50`}
                  disabled={isDisabledSubmit}
                />
                {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Price (₹)
                </label>
                <input
                  type="number"
                  value={manualData.price}
                  onChange={(e) => {
                    setManualData({ ...manualData, price: e.target.value });
                    if (errors.price) {
                      setErrors({ ...errors, price: '' });
                    }
                  }}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  className={`w-full px-4 py-2 rounded-lg border ${
                    errors.price
                      ? 'border-red-400 dark:border-red-500'
                      : 'border-slate-300 dark:border-slate-600'
                  } bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50`}
                  disabled={isDisabledSubmit}
                />
                {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Image URL
                </label>
                <input
                  type="url"
                  value={manualData.image}
                  onChange={(e) => {
                    setManualData({ ...manualData, image: e.target.value });
                    if (errors.image) {
                      setErrors({ ...errors, image: '' });
                    }
                  }}
                  placeholder="https://..."
                  className={`w-full px-4 py-2 rounded-lg border ${
                    errors.image
                      ? 'border-red-400 dark:border-red-500'
                      : 'border-slate-300 dark:border-slate-600'
                  } bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50`}
                  disabled={isDisabledSubmit}
                />
                {errors.image && <p className="text-red-500 text-sm mt-1">{errors.image}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Product URL *
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (errors.url) {
                      setErrors({ ...errors, url: '' });
                    }
                  }}
                  placeholder="https://..."
                  className={`w-full px-4 py-2 rounded-lg border ${
                    errors.url
                      ? 'border-red-400 dark:border-red-500'
                      : 'border-slate-300 dark:border-slate-600'
                  } bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50`}
                  disabled={isDisabledSubmit}
                />
                {errors.url && <p className="text-red-500 text-sm mt-1">{errors.url}</p>}
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isDisabledSubmit || !manualData.title.trim() || !url.trim()}
                  className="flex-1 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isDisabledSubmit ? 'Adding...' : 'Add to Cart'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowManualEntry(false);
                    setManualData({ title: '', price: '', image: '' });
                    setErrors({});
                  }}
                  disabled={isDisabledSubmit}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Back
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          disabled={isDisabledSubmit}
          className="absolute top-4 right-4 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300 disabled:opacity-50"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
