'use client';

import { ICartItem } from '@/models/CartItem';
import { useCartStore } from '@/lib/store';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { showToast } from './Toast';

interface CartItemComponentProps {
  item: ICartItem;
  onDeleted?: () => void;
}

const SOURCE_BADGES: Record<string, { bg: string; text: string }> = {
  amazon: { bg: 'bg-orange-100 dark:bg-orange-900', text: 'text-orange-800 dark:text-orange-200' },
  flipkart: { bg: 'bg-blue-100 dark:bg-blue-900', text: 'text-blue-800 dark:text-blue-200' },
  myntra: { bg: 'bg-pink-100 dark:bg-pink-900', text: 'text-pink-800 dark:text-pink-200' },
  nykaa: { bg: 'bg-purple-100 dark:bg-purple-900', text: 'text-purple-800 dark:text-purple-200' },
  ajio: { bg: 'bg-green-100 dark:bg-green-900', text: 'text-green-800 dark:text-green-200' },
  other: { bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-800 dark:text-gray-200' },
};

export function CartItemCard({ item, onDeleted }: CartItemComponentProps) {
  const { deleteItem, isLoading } = useCartStore();
  const [isDeleting, setIsDeleting] = useState(false);
  const badge = SOURCE_BADGES[item.source] || SOURCE_BADGES.other;

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to remove this item from your cart?')) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteItem((item._id as any).toString());
      showToast('Item removed from cart', 'success');
      onDeleted?.();
    } catch (error) {
      showToast('Failed to remove item', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const itemLoading = isLoading || isDeleting;

  return (
    <div className={`group relative overflow-hidden rounded-2xl border border-slate-200/50 dark:border-slate-700/50 bg-white/40 dark:bg-slate-900/40 backdrop-blur-lg hover:bg-white/60 dark:hover:bg-slate-900/60 transition-all duration-300 hover:shadow-lg p-4 ${
      itemLoading ? 'opacity-60 pointer-events-none' : ''
    }`}>
      {/* Background gradient effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-slate-100/20 dark:to-slate-800/20 opacity-0 group-hover:opacity-100 transition-opacity" />

      <div className="relative space-y-3">
        {/* Product Image */}
        <div className="relative w-full h-48 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
          {item.image ? (
            <Image
              src={item.image}
              alt={item.title}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-300"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              priority={false}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <svg
                className="w-12 h-12 text-slate-300 dark:text-slate-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
          )}

          {/* Source Badge */}
          <div
            className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold ${badge.bg} ${badge.text}`}
          >
            {item.source.charAt(0).toUpperCase() + item.source.slice(1)}
          </div>

          {/* Deleting Overlay */}
          {itemLoading && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white" />
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="space-y-2">
          <h3 className="font-semibold text-slate-900 dark:text-white line-clamp-2 text-sm">
            {item.title}
          </h3>

          {item.price > 0 && (
            <p className="text-lg font-bold text-slate-900 dark:text-white">
              ₹{item.price.toLocaleString('en-IN')}
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-3">
            <Link
              href={item.productUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 px-3 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium transition-colors text-center disabled:opacity-50"
              onClick={(e) => {
                if (itemLoading) {
                  e.preventDefault();
                }
              }}
            >
              View
            </Link>
            <button
              onClick={handleDelete}
              disabled={itemLoading}
              className="px-3 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title={itemLoading ? 'Removing...' : 'Delete item'}
            >
              {isDeleting ? (
                <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              ) : (
                'Delete'
              )}
            </button>
          </div>
        </div>

        {/* Added date */}
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Added {new Date(item.createdAt).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </p>
      </div>
    </div>
  );
}
