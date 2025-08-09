'use client';

import Link from 'next/link';
import { useLanguage } from './Providers';
import { FaTwitter, FaGithub, FaDiscord, FaGlobe } from 'react-icons/fa';

export default function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="w-full mt-16 border-t border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-900/70 backdrop-blur">
      {/* Accent gradient line */}
      <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-amber-400" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2l7 4v8l-7 4-7-4V6l7-4z" />
              </svg>
            </span>
            <span className="font-semibold text-lg text-gray-900 dark:text-gray-100">{t?.brand || 'ResumeNFT'}</span>
          </div>
          <p className="text-sm leading-6 text-gray-600 dark:text-gray-300">
            Mint, own, and showcase your professional identity as an NFT.
          </p>
          <div className="flex items-center gap-4 mt-5 text-gray-600 dark:text-gray-300">
            <a href="#" aria-label="Twitter" className="hover:text-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 rounded-md transition-colors">
              <FaTwitter className="h-5 w-5 sm:h-6 sm:w-6" />
            </a>
            <a href="#" aria-label="GitHub" className="hover:text-gray-900 dark:hover:text-white focus:outline-none focus:ring-2 focus:ring-gray-500/30 rounded-md transition-colors">
              <FaGithub className="h-5 w-5 sm:h-6 sm:w-6" />
            </a>
            <a href="#" aria-label="Discord" className="hover:text-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 rounded-md transition-colors">
              <FaDiscord className="h-5 w-5 sm:h-6 sm:w-6" />
            </a>
            <a href="#" aria-label="Website" className="hover:text-green-600 focus:outline-none focus:ring-2 focus:ring-green-500/40 rounded-md transition-colors">
              <FaGlobe className="h-5 w-5 sm:h-6 sm:w-6" />
            </a>
          </div>
        </div>

        {/* Navigation - responsive */}
        <div>
          {/* Mobile: collapsible */}
          <div className="lg:hidden">
            <details className="group rounded-lg border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/60 p-3">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-gray-900 dark:text-gray-100">
                <span>{t?.nav?.title || 'Navigate'}</span>
                <svg className="h-4 w-4 transition-transform group-open:rotate-180" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.94a.75.75 0 111.08 1.04l-4.24 4.5a.75.75 0 01-1.08 0l-4.24-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                </svg>
              </summary>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link href="/" className="block rounded-md px-2 py-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-colors">
                    {t?.nav?.home || 'Home'}
                  </Link>
                </li>
                <li>
                  <Link href="/resume-builder" className="block rounded-md px-2 py-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-colors">
                    {t?.nav?.create || 'Create Resume'}
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="block rounded-md px-2 py-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-colors">
                    {t?.nav?.nfts || 'My NFTs'}
                  </Link>
                </li>
              </ul>
            </details>
          </div>
          {/* Desktop: static list */}
          <div className="hidden lg:block">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">{t?.nav?.title || 'Navigate'}</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors">{t?.nav?.home || 'Home'}</Link>
              </li>
              <li>
                <Link href="/resume-builder" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors">{t?.nav?.create || 'Create Resume'}</Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors">{t?.nav?.nfts || 'My NFTs'}</Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Resources - responsive */}
        <div>
          <div className="lg:hidden">
            <details className="group rounded-lg border border-gray-200 dark:border-gray-800 bg-white/60 dark:bg-gray-900/60 p-3">
              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-gray-900 dark:text-gray-100">
                <span>{t?.footer?.resourcesTitle || 'Resources'}</span>
                <svg className="h-4 w-4 transition-transform group-open:rotate-180" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.94a.75.75 0 111.08 1.04l-4.24 4.5a.75.75 0 01-1.08 0l-4.24-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                </svg>
              </summary>
              <ul className="mt-3 space-y-2 text-sm">
                <li><a href="#" className="block rounded-md px-2 py-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-colors">Docs</a></li>
                <li><a href="#" className="block rounded-md px-2 py-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-colors">Guides</a></li>
                <li><a href="#" className="block rounded-md px-2 py-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white transition-colors">Support</a></li>
              </ul>
            </details>
          </div>
          <div className="hidden lg:block">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">{t?.footer?.resourcesTitle || 'Resources'}</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors">Docs</a></li>
              <li><a href="#" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors">Guides</a></li>
              <li><a href="#" className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors">Support</a></li>
            </ul>
          </div>
        </div>

        {/* Newsletter */}
        <div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-3">{t?.footer?.newsletterTitle || 'Stay updated'}</h4>
          <form onSubmit={(e) => e.preventDefault()} className="flex w-full flex-col sm:flex-row gap-2">
            <label htmlFor="newsletter-email" className="sr-only">Email</label>
            <input
              id="newsletter-email"
              type="email"
              placeholder="Your email"
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button className="w-full sm:w-auto px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors">
              {t?.footer?.subscribe || 'Subscribe'}
            </button>
          </form>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{t?.footer?.consent || 'No spam. Unsubscribe anytime.'}</p>
        </div>
      </div>

      <div className="border-t border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600 dark:text-gray-300">
          <span>© {year} {t?.brand || 'ResumeNFT'}. {t?.footer?.rights || 'All rights reserved.'}</span>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-gray-900 dark:hover:text-white transition-colors">{t?.footer?.privacy || 'Privacy'}</a>
            <a href="#" className="hover:text-gray-900 dark:hover:text-white transition-colors">{t?.footer?.terms || 'Terms'}</a>
            <span className="text-[11px] text-gray-500">Built with Next.js • Tailwind CSS • RainbowKit</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
