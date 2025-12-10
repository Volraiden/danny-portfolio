'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useTheme } from '@/context/theme-context';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/portfolio', label: 'Photography Portfolio' },
  { href: '/dev-portfolio', label: 'Dev Portfolio' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
  { href: '/reviews', label: 'Reviews' },
  { href: '/status', label: 'Status' },
];

import Image from 'next/image';

export default function Navigation({ logoUrl }: { logoUrl?: string | null }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const { mode, toggleTheme } = useTheme();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatDateTime = (date: Date) => {
    return date.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  if (pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[var(--color-bg)]/90 backdrop-blur-md border-b border-[var(--color-border)]">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Name */}
          <Link 
            href="/" 
            className="text-lg font-semibold text-[#2D2D2F] hover:text-[#1A1A1B] tracking-tight flex items-center gap-2"
          >
            {logoUrl ? (
              <div className="w-8 h-8 relative rounded-full overflow-hidden">
                <Image src={logoUrl} alt="Logo" fill className="object-cover" />
              </div>
            ) : null}
            <span>DLB</span>
          </Link>

          {/* Time Display */}
          <div className="hidden lg:flex items-center">
            <span className="text-sm font-medium text-black">
              {formatDateTime(currentTime)}
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  pathname === link.href
                    ? 'text-[#1A1A1B]'
                    : 'text-[#6B6B6E] hover:text-[#2D2D2F]'
                }`}
              >
                {link.label}
              </Link>
            ))}
            <button
              onClick={toggleTheme}
              className="relative inline-flex h-8 w-14 items-center rounded-full border border-white/30 bg-gradient-to-r from-white/60 to-white/10 p-1 shadow-[0_5px_20px_rgba(0,0,0,0.25)] backdrop-blur-sm transition-all duration-300 focus-visible:ring focus-visible:ring-white/40 hover:border-white/60 hover:-translate-y-0.5"
              aria-label="Toggle theme"
            >
              <span className="absolute left-1 flex h-3 w-3 items-center justify-center">
                <span
                  className={`h-2 w-2 rounded-full bg-yellow-400 shadow-[0_0_6px_rgba(255,255,255,0.7)] transition-all duration-300 ${
                    mode === 'dark' ? 'opacity-40' : 'opacity-100'
                  }`}
                />
              </span>
              <span className="absolute right-1 flex h-3 w-3 items-center justify-center">
                <span
                  className={`h-2 w-2 rounded-full bg-white shadow-[0_0_6px_rgba(66,153,225,0.9)] transition-all duration-300 ${
                    mode === 'dark' ? 'opacity-100' : 'opacity-30'
                  }`}
                />
              </span>
              <span
                className={`relative flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-[0_8px_20px_rgba(0,0,0,0.35)] transition-transform duration-300 ${
                  mode === 'dark'
                    ? 'translate-x-6 bg-[#1A1A1B] shadow-[0_8px_25px_rgba(0,0,0,0.7)]'
                    : 'translate-x-0'
                }`}
              >
                <span className="sr-only">{mode === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
              </span>
            </button>
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="text-sm font-medium px-4 py-2 rounded-xl bg-[#2D2D2F] text-white hover:bg-[#1A1A1B] transition-colors"
              >
                Login
              </Link>
              <Link
                href="/ai-chat"
                className="text-sm font-medium px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 hover:shadow-lg hover:scale-105 flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                AI Chat
              </Link>
            </div>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            className="md:hidden p-2 rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface)]"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-[#D4D4D6]">
            <div className="flex flex-col space-y-3">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-sm font-medium px-3 py-2 rounded-lg transition-colors ${
                    pathname === link.href
                      ? 'text-[#1A1A1B] bg-[#E6E6E8]'
                      : 'text-[#6B6B6E] hover:text-[#2D2D2F] hover:bg-[#E6E6E8]'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-medium px-4 py-2 rounded-xl bg-[#2D2D2F] text-white hover:bg-[#1A1A1B] text-center"
                >
                  Login
                </Link>
                <Link
                  href="/ai-chat"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-medium px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 text-center flex items-center justify-center gap-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  AI Chat
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
