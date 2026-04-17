'use client';

import { useSession, signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useCallback } from 'react';
import { Navbar } from '@/components/Navbar';
import { useCartStore } from '@/lib/store';
import { CartItemCard } from '@/components/CartItemCard';
import { AddProductModal } from '@/components/AddProductModal';
import { CartSkeletonGrid, DashboardStatsSkeleton } from '@/components/Skeletons';
import { useToast, ToastContainer, showToast } from '@/components/Toast';

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { items, fetchCart, isLoading, error, clearError, statistics } = useCartStore();
  const { toasts } = useToast();
  const [initialLoadAttempted, setInitialLoadAttempted] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  // Fetch cart on mount
  const handleFetchCart = useCallback(async () => {
    try {
      await fetchCart();
      setInitialLoadAttempted(true);
    } catch (err) {
      setInitialLoadAttempted(true);
      showToast('Failed to load cart items', 'error');
    }
  }, [fetchCart]);

  useEffect(() => {
    if (status === 'authenticated') {
      handleFetchCart();
    }
  }, [status, handleFetchCart]);

  // Show error toast when error occurs
  useEffect(() => {
    if (error) {
      showToast(error, 'error');
      clearError();
    }
  }, [error, clearError]);

  // Loading state
  if (status === 'loading' || !initialLoadAttempted) {
    return (
      <>
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" />
        </div>
      </>
    );
  }

  if (!session) {
    return null;
  }

  const totalPrice = items.reduce((sum, item) => sum + (item.price || 0), 0);
  const averagePrice = items.length > 0 ? totalPrice / items.length : 0;

  return (
    <>
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white">
              Your Cart
            </h1>
            <p className="text-slate-600 dark:text-slate-400 mt-2">
              {items.length} item{items.length !== 1 ? 's' : ''} • Total: ₹
              {totalPrice.toLocaleString('en-IN')}
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold transition-all transform hover:scale-105 flex items-center gap-2 whitespace-nowrap"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Product
          </button>
        </div>

        {/* Stats Cards */}
        {isLoading ? (
          <DashboardStatsSkeleton />
        ) : (
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 backdrop-blur-lg">
              <p className="text-sm text-slate-600 dark:text-slate-400">Items</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">{items.length}</p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 backdrop-blur-lg">
              <p className="text-sm text-slate-600 dark:text-slate-400">Total Value</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">
                ₹{totalPrice.toLocaleString('en-IN')}
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 backdrop-blur-lg">
              <p className="text-sm text-slate-600 dark:text-slate-400">Avg. Price</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">
                {items.length > 0 ? `₹${Math.round(averagePrice).toLocaleString('en-IN')}` : '₹0'}
              </p>
            </div>
          </div>
        )}

        {/* Cart Items Grid */}
        {isLoading ? (
          <CartSkeletonGrid count={6} />
        ) : items.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <CartItemCard
                key={(item._id as any).toString()}
                item={item}
                onDeleted={() => showToast('Item removed from cart', 'success')}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-100 dark:bg-slate-800 mb-4">
              <svg
                className="w-10 h-10 text-slate-400 dark:text-slate-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold text-slate-900 dark:text-white mb-2">
              Your cart is empty
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Start adding products to your universal cart by clicking the button above
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors"
            >
              Add First Product
            </button>
          </div>
        )}
      </main>

      {/* Add Product Modal */}
      <AddProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          setIsModalOpen(false);
          showToast('Product added to cart successfully!', 'success');
          handleFetchCart();
        }}
      />

      {/* Toast Container */}
      <ToastContainer toasts={toasts} />
    </>
  );
}
