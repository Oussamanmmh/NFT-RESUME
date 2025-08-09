'use client';

import { getDefaultWallets, RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { configureChains, createConfig, WagmiConfig } from 'wagmi';
import { sepolia } from 'wagmi/chains';
import { alchemyProvider } from 'wagmi/providers/alchemy';
import { publicProvider } from 'wagmi/providers/public';
import React, { createContext, useContext, useEffect, useState } from 'react';

import '@rainbow-me/rainbowkit/styles.css';

const ALCHEMY_ID = process.env.NEXT_PUBLIC_ALCHEMY_ID;
const chainList = [sepolia];
const providers = [];
if (ALCHEMY_ID) {
  providers.push(alchemyProvider({ apiKey: ALCHEMY_ID }));
}
providers.push(publicProvider());

const { chains, publicClient } = configureChains(chainList, providers);

const { connectors } = getDefaultWallets({
  appName: 'Web3 Resume NFT',
  projectId: process.env.NEXT_PUBLIC_WC_PROJECT_ID || 'YOUR_PROJECT_ID',
  chains
});

const wagmiConfig = createConfig({
  autoConnect: true,
  connectors,
  publicClient
});

// ---- Language Context ----
const LanguageContext = createContext({ lang: 'en', t: null, setLanguage: () => {} });

async function fetchLocale(lang) {
  try {
    const res = await fetch(`/locales/${lang}/common.json`, { cache: 'no-store' });
    if (!res.ok) throw new Error('locale');
    return await res.json();
  } catch {
    const res = await fetch('/locales/en/common.json', { cache: 'no-store' });
    return await res.json();
  }
}

function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en');
  const [t, setT] = useState(null);

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem('lang') : null;
    const initial = saved || 'en';
    applyLang(initial);
    setLang(initial);
    fetchLocale(initial).then(setT);
  }, []);

  function applyLang(l) {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.setAttribute('lang', l);
      root.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
    }
    if (typeof localStorage !== 'undefined') localStorage.setItem('lang', l);
  }

  async function setLanguage(l) {
    setLang(l);
    applyLang(l);
    const data = await fetchLocale(l);
    setT(data);
  }

  return (
    <LanguageContext.Provider value={{ lang, t, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function Providers({ children }) {
  return (
    <WagmiConfig config={wagmiConfig}>
      <RainbowKitProvider chains={chains}>
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </RainbowKitProvider>
    </WagmiConfig>
  );
}
