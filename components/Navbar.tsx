'use client';

import { useSession, signOut, signIn } from 'next-auth/react';
import Link from 'next/link';
import { ThemeToggle } from './ThemeToggle';

export function Navbar() {
  const { data: session, status } = useSession();

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">UC</span>
            </div>
            <span className="text-slate-900 dark:text-white">Universal Cart</span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-6">
            {status === 'authenticated' && session?.user ? (
              <>
                <Link
                  href="/dashboard"
                  className="text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  Dashboard
                </Link>
                <div className="flex items-center gap-3">
                  <ThemeToggle />
                  <div className="flex items-center gap-2">
                    {session.user.image && (
                      <img
                        src={session.user.image}
                        alt="Profile"
                        className="w-8 h-8 rounded-full"
                      />
                    )}
                    <span className="text-sm text-slate-700 dark:text-slate-300">
                      {session.user.name}
                    </span>
                    <button
                      onClick={() => signOut()}
                      className="ml-2 px-3 py-1 text-sm rounded-lg bg-red-500 hover:bg-red-600 text-white transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <ThemeToggle />
                <button
                  onClick={() => signIn('google')}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                >
                  Sign In
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
