'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useConnectModal } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import { useEffect, useState } from 'react';
import { useLanguage } from './Providers';
import { SiEthereum, SiBitcoin, SiSolidity, SiPolygon, SiChainlink, SiIpfs, SiPolkadot } from 'react-icons/si';

function AlchemyLogo({ className = 'h-8 w-8' }) {
  // Simple custom A-like logo reminiscent of Alchemy University (not the official mark)
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <path d="M32 6l22 40H10L32 6z" fill="url(#g)" />
      <rect x="22" y="40" width="20" height="6" rx="3" fill="#1f2937" />
    </svg>
  );
}

export default function HeroSection() {
  const { openConnectModal } = useConnectModal();
  const { isConnected } = useAccount();
  const { t } = useLanguage();

  const handleConnectClick = () => {
    if (isConnected) {
      window.location.href = '/resume-builder';
    } else {
      openConnectModal?.();
    }
  };

  if (!t) return null;

  // Build logo list using component refs (filter out any missing icons)
  const logoDefs = [
    { key: 'alchemy', Icon: AlchemyLogo },
    { key: 'ethereum', Icon: SiEthereum },
    { key: 'bitcoin', Icon: SiBitcoin },
    { key: 'solidity', Icon: SiSolidity },
    { key: 'polygon', Icon: SiPolygon },
    { key: 'chainlink', Icon: SiChainlink },
    { key: 'ipfs', Icon: SiIpfs },
    { key: 'polkadot', Icon: SiPolkadot },
  ].filter(d => typeof d.Icon === 'function');

  const marqueeItems = [...logoDefs, ...logoDefs, ...logoDefs];

  return (
    <section className="w-full flex flex-col items-center justify-center min-h-screen px-4 relative overflow-hidden">
      {/* Clean background */}
      <div className="absolute inset-0 bg-white dark:bg-gray-900"></div>
      
      {/* Subtle floating elements */}
      <motion.div 
        className="absolute top-20 left-10 w-32 h-32 bg-blue-500/10 dark:bg-blue-400/10 rounded-full filter blur-3xl"
        animate={{ 
          y: [0, -20, 0],
          x: [0, 10, 0],
        }}
        transition={{ 
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div 
        className="absolute bottom-20 right-10 w-40 h-40 bg-purple-500/10 dark:bg-purple-400/10 rounded-full filter blur-3xl"
        animate={{ 
          y: [0, 15, 0],
          x: [0, -15, 0],
        }}
        transition={{ 
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      
      <div className="relative z-10 max-w-6xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-6"
        >
          <span className="inline-block px-4 py-2 bg-blue-50 dark:bg-blue-900/30 rounded-full text-sm font-semibold text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            <svg className="inline w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L13.09 8.26L19 7L14.74 12L19 17L13.09 15.74L12 22L10.91 15.74L5 17L9.26 12L5 7L10.91 8.26L12 2Z"/>
            </svg>
            The Future of Professional Identity
          </span>
        </motion.div>
        
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-5xl md:text-7xl lg:text-8xl font-display font-black text-center leading-tight tracking-tight mb-8"
        >
          <span className="text-blue-600 dark:text-blue-400">
            {t.hero.headline.split(' on')[0]}
          </span>
          <br />
          <span className="text-gray-900 dark:text-gray-100">
            {t.hero.headline.includes(' on') ? t.hero.headline.split(' on')[1] : ''}
          </span>
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="text-xl md:text-2xl lg:text-3xl text-gray-600 dark:text-gray-300 text-center max-w-4xl mx-auto mb-12 leading-relaxed font-medium"
        >
          {t.hero.sub}
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6, duration: 0.7 }}
          className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16"
        >
          <button
            type="button"
            onClick={handleConnectClick}
            className="group relative px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-xl shadow-lg transition-all duration-300 transform hover:scale-105 hover:-translate-y-1"
          >
            <span className="relative z-10 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              {isConnected ? t.hero.builder : t.hero.connect}
            </span>
          </button>

          <Link 
            href="/resume-builder" 
            className="group relative px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold text-lg rounded-xl shadow-lg transition-all duration-300 transform hover:scale-105 hover:-translate-y-1"
          >
            <span className="relative z-10 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              {t.hero.mint}
            </span>
          </Link>
        </motion.div>
        
        {/* Trusted by marquee */}
        <div className="mt-4 md:mt-2">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">Trusted by builders in Web3</p>
          <div className="relative w-full overflow-hidden py-3">
            <motion.div
              className="flex items-center gap-10 md:gap-14 opacity-80 hover:opacity-100"
              initial={{ x: 0 }}
              animate={{ x: ['0%', '-50%'] }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            >
              {marqueeItems.map((item, idx) => {
                const LogoIcon = item.Icon;
                return (
                  <div key={`${item.key}-${idx}`} className="shrink-0 flex items-center gap-3 text-gray-600 dark:text-gray-300">
                    <span className="inline-flex items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-3">
                      <LogoIcon className="h-9 w-9" />
                    </span>
                    <span className="text-sm font-medium hidden sm:inline text-gray-700 dark:text-gray-200 capitalize">
                      {item.key}
                    </span>
                  </div>
                );
              })}
            </motion.div>
          </div>
        </div>
        
        {/* Feature highlights */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto"
        >
          <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/50 rounded-2xl flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Immutable</h3>
            <p className="text-gray-600 dark:text-gray-300">Your credentials are permanently secured on the blockchain</p>
          </div>
          
          <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/50 rounded-2xl flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Portable</h3>
            <p className="text-gray-600 dark:text-gray-300">Take your verified resume anywhere, anytime</p>
          </div>
          
          <div className="flex flex-col items-center text-center p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm">
            <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/50 rounded-2xl flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">Unique</h3>
            <p className="text-gray-600 dark:text-gray-300">Stand out with a one-of-a-kind digital identity</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
