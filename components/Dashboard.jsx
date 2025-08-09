'use client';
import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import ResumeCard from './ResumeCard';
import { motion } from 'framer-motion';
import { useLanguage } from './Providers';

const mockNFTs = [
  {
    tokenId: '1',
    resume: {
      name: 'Jane Doe',
      photo: null,
      education: [
        { school: 'MIT', degree: 'BSc Computer Science', year: '2024' },
      ],
      experience: [
        { company: 'OpenAI', role: 'AI Engineer', duration: '2024-2025' },
      ],
      skills: ['Solidity', 'React', 'Web3'],
      projects: [
        { title: 'NFT Resume', description: 'Minted my resume as an NFT', link: '' },
      ],
    },
    opensea: 'https://opensea.io/assets/1',
  },
  // Add more mock NFTs as needed
];

export default function Dashboard() {
  const { isConnected } = useAccount();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [nfts, setNfts] = useState([]);

  useEffect(() => {
    setLoading(true);
    // Simulate loading NFTs
    const timer = setTimeout(() => {
      setNfts(isConnected ? mockNFTs : []);
      setLoading(false);
    }, 1800);
    return () => clearTimeout(timer);
  }, [isConnected]);

  if (!t) return null;

  return (
    <div className="w-full max-w-5xl mx-auto mt-12">
      <h1 className="text-3xl font-bold mb-8 text-center bg-gradient-to-r from-indigo-500 via-pink-500 to-yellow-400 bg-clip-text text-transparent">{t.dashboard.title}</h1>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(3)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : nfts.length === 0 ? (
        <div className="text-center text-gray-500 dark:text-gray-400">{t.dashboard.empty}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {nfts.map(nft => (
            <motion.div
              key={nft.tokenId}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="relative"
            >
              <ResumeCard resume={nft.resume} />
              <a
                href={nft.opensea}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute top-4 right-4 px-3 py-1 bg-indigo-600 text-white rounded-lg text-sm font-medium shadow hover:bg-indigo-700 transition-all"
              >
                {t.dashboard.viewOpenSea}
              </a>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="w-full max-w-md bg-gradient-to-br from-indigo-100 via-white to-purple-100 dark:from-gray-800 dark:via-gray-900 dark:to-indigo-900 rounded-2xl shadow-lg p-8 animate-pulse h-96 flex flex-col gap-4">
      <div className="w-24 h-24 rounded-full bg-gray-200 dark:bg-gray-700 mx-auto" />
      <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mx-auto" />
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mx-auto" />
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mx-auto" />
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mx-auto" />
      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mx-auto" />
    </div>
  );
}
