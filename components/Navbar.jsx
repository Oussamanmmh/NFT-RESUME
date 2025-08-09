'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Disclosure, Transition, Menu } from '@headlessui/react';
import { Bars3Icon, XMarkIcon, MoonIcon, SunIcon } from '@heroicons/react/24/outline';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { US, ES, SA } from 'country-flag-icons/react/3x2';
import { useLanguage } from './Providers';

const navLinks = [
  { key: 'home', href: '/' },
  { key: 'create', href: '/resume-builder' },
  { key: 'nfts', href: '/dashboard' },
];

function FlagIcon({ lang, className = 'h-4 w-6' }) {
  const cls = `${className} rounded-sm overflow-hidden`;
  if (lang === 'en') return <US title="United States" className={cls} />;
  if (lang === 'es') return <ES title="España" className={cls} />;
  if (lang === 'ar') return <SA title="المملكة العربية السعودية" className={cls} />;
  return null;
}

async function loadLocale(lang) {
  try {
    const res = await fetch(`/locales/${lang}/common.json`, { cache: 'no-store' });
    if (!res.ok) throw new Error('locale');
    return await res.json();
  } catch {
    return await (await fetch(`/locales/en/common.json`, { cache: 'no-store' })).json();
  }
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, t, setLanguage } = useLanguage();
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  // theme only (language handled by context now)
  const applyTheme = (isDark) => {
    const root = document.documentElement;
    const body = document.body;
    root.classList.toggle('dark', isDark);
    body.classList.toggle('dark', isDark);
    root.style.colorScheme = isDark ? 'dark' : 'light';
  };

  useEffect(() => {
    setMounted(true);
    const savedTheme = typeof window !== 'undefined' ? localStorage.getItem('theme') : null;
    const systemPrefersDark = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldBeDark = savedTheme === 'dark' || (!savedTheme && systemPrefersDark);
    setDark(shouldBeDark);
    if (typeof document !== 'undefined') applyTheme(shouldBeDark);
  }, []);

  useEffect(() => { /* t is updated by context */ }, [t]);

  const toggleDark = () => {
    const newDarkMode = !dark;
    setDark(newDarkMode);
    if (typeof window !== 'undefined') {
      applyTheme(newDarkMode);
      localStorage.setItem('theme', newDarkMode ? 'dark' : 'light');
    }
  };

  const isActive = (href) => href === pathname;

  if (!mounted || !t) {
    return (
      <nav className="sticky top-0 z-50 w-full border-b border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-900/70 backdrop-blur">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-4 py-3">
          <div className="h-6 w-28 rounded bg-gray-200 dark:bg-gray-800" />
          <div className="h-8 w-40 rounded bg-gray-200 dark:bg-gray-800" />
        </div>
      </nav>
    );
  }

  return (
    <Disclosure as="nav" className="sticky top-0 z-50 w-full border-b border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-900/70 backdrop-blur">
      {({ open }) => (
        <>
          <div className="mx-auto max-w-7xl px-4">
            <div className="flex h-16 items-center justify-between">
              {/* Left: Brand + Desktop Nav */}
              <div className="flex items-center gap-6">
                <Link href="/" className="flex items-center gap-2 group">
                  {/* Simple brand mark */}
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm group-hover:shadow-md transition-shadow">
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2l7 4v8l-7 4-7-4V6l7-4z" />
                    </svg>
                  </span>
                  <span className="font-semibold text-lg text-gray-900 dark:text-gray-100">{t.brand}</span>
                </Link>

                <div className="hidden md:flex items-center gap-1 ml-2">
                  {navLinks.map((link) => (
                    <Link
                      key={link.key}
                      href={link.href}
                      className={`${
                        isActive(link.href)
                          ? 'text-gray-900 dark:text-gray-100 bg-gray-100 dark:bg-gray-800'
                          : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100/80 dark:hover:bg-gray-800/80'
                      } px-3 py-2 rounded-lg text-sm font-medium transition-colors`}
                    >
                      {t.nav[link.key]}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Right: Lang + Theme + Connect */}
              <div className="flex items-center gap-2">
                {/* Language dropdown with flags */}
                <Menu as="div" className="relative inline-block text-left">
                  <Menu.Button className="inline-flex items-center gap-2 h-9 px-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800">
                    <FlagIcon lang={lang} />
                    <span className="text-sm font-medium">{lang === 'en' ? 'English' : lang === 'es' ? 'Español' : 'العربية'}</span>
                    <svg className="h-4 w-4 opacity-70" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                      <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z" clipRule="evenodd" />
                    </svg>
                  </Menu.Button>
                  <Transition
                    enter="transition ease-out duration-100"
                    enterFrom="transform opacity-0 scale-95"
                    enterTo="transform opacity-100 scale-100"
                    leave="transition ease-in duration-75"
                    leaveFrom="transform opacity-100 scale-100"
                    leaveTo="transform opacity-0 scale-95"
                  >
                    <Menu.Items className="absolute right-0 mt-2 w-44 origin-top-right rounded-lg bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow focus:outline-none p-1">
                      {['en','es','ar'].map((l) => (
                        <Menu.Item key={l}>
                          {({ active }) => (
                            <button onClick={() => setLanguage(l)} className={`${active ? 'bg-gray-100 dark:bg-gray-800' : ''} flex w-full items-center gap-2 px-3 py-2 rounded-md text-sm text-gray-700 dark:text-gray-200`}>
                              <FlagIcon lang={l} />
                              <span>{l === 'en' ? 'English' : l === 'es' ? 'Español' : 'العربية'}</span>
                            </button>
                          )}
                        </Menu.Item>
                      ))}
                    </Menu.Items>
                  </Transition>
                </Menu>

                <button
                  aria-label="Toggle Dark Mode"
                  onClick={toggleDark}
                  className="inline-flex items-center justify-center h-9 w-9 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  {dark ? <SunIcon className="h-5 w-5 text-amber-400" /> : <MoonIcon className="h-5 w-5 text-gray-600" />}
                </button>
                <div className="hidden sm:block ml-1">
                  <ConnectButton showBalance={false} accountStatus="address" />
                </div>

                {/* Mobile menu button */}
                <div className="md:hidden ml-1">
                  <Disclosure.Button className="inline-flex items-center justify-center rounded-lg p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <span className="sr-only">Open main menu</span>
                    {open ? <XMarkIcon className="block h-6 w-6" /> : <Bars3Icon className="block h-6 w-6" />}
                  </Disclosure.Button>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile panel */}
          <Transition
            enter="transition duration-150 ease-out"
            enterFrom="transform scale-95 opacity-0"
            enterTo="transform scale-100 opacity-100"
            leave="transition duration-100 ease-in"
            leaveFrom="transform scale-100 opacity-100"
            leaveTo="transform scale-95 opacity-0"
          >
            <Disclosure.Panel className="md:hidden border-t border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-900/80 backdrop-blur">
              <div className="space-y-1 px-4 py-3">
                {navLinks.map((link) => (
                  <Link
                    key={link.key}
                    href={link.href}
                    className={`${
                      isActive(link.href)
                        ? 'text-gray-900 dark:text-gray-100 bg-gray-100 dark:bg-gray-800'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                    } block rounded-lg px-3 py-2 text-base font-medium`}
                  >
                    {t.nav[link.key]}
                  </Link>
                ))}
                <div className="pt-2">
                  <ConnectButton showBalance={false} accountStatus="address" />
                </div>
              </div>
            </Disclosure.Panel>
          </Transition>
        </>
      )}
    </Disclosure>
  );
}
