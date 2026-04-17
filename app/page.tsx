'use client';

import { useSession, signIn } from 'next-auth/react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function Home() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, router]);

  return (
    <>
      <Navbar />
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="max-w-2xl text-center space-y-8">
          {/* Hero Section */}
          <div className="space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600">
              <span className="text-3xl font-bold text-white">UC</span>
            </div>

            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 dark:text-white">
              Universal Cart
            </h1>

            <p className="text-xl text-slate-600 dark:text-slate-400">
              Save and manage shopping cart items from multiple e-commerce platforms in one unified interface.
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-4 mt-12">
            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 backdrop-blur-lg">
              <div className="text-3xl mb-3">🛍️</div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Multi-Platform</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Support for Amazon, Flipkart, Myntra, Nykaa, Ajio and more
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 backdrop-blur-lg">
              <div className="text-3xl mb-3">📊</div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Smart Organization</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Track prices, organize items, and manage your shopping in one place
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 backdrop-blur-lg">
              <div className="text-3xl mb-3">🔒</div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Secure & Private</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Your data is encrypted and secure with Google OAuth authentication
              </p>
            </div>
          </div>

          {/* CTA Button */}
          <div className="pt-8">
            <button
              onClick={() => signIn('google')}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold transition-all transform hover:scale-105"
            >
              Get Started with Google
            </button>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-4">
              No credit card required. Sign in to start managing your cart.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
