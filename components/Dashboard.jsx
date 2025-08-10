"use client";
import { useState, useEffect, useRef } from 'react';
import { useAccount, usePublicClient, useContractRead } from 'wagmi';
import { motion } from 'framer-motion';
import ResumeCard from './ResumeCard';
import { useLanguage } from './Providers';
import abiJson from '../abi/ResumeNFT.json';

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_RESUME_NFT_CONTRACT;
const EXPECTED_CHAIN_ID = Number(process.env.NEXT_PUBLIC_CHAIN_ID || 0);

function ipfsToHttp(uri) {
  if (!uri) return '';
  if (uri.startsWith('ipfs://')) return `https://ipfs.io/ipfs/${uri.replace('ipfs://', '')}`;
  return uri;
}

export default function Dashboard() {
  const { address, isConnected, chainId } = useAccount();
  const { t } = useLanguage();
  const publicClient = usePublicClient();
  const [loading, setLoading] = useState(false);
  const [nfts, setNfts] = useState([]);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  // Reads
  const { data: nextTokenIdData } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: abiJson.abi,
    functionName: 'nextTokenId',
    watch: true,
    enabled: !!CONTRACT_ADDRESS
  });
  const { data: mintedCountData } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: abiJson.abi,
    functionName: 'minted',
    args: address ? [address] : undefined,
    watch: true,
    enabled: !!CONTRACT_ADDRESS && !!address
  });

  useEffect(() => {
    if (!isConnected || !address || !nextTokenIdData) { setNfts([]); return; }
    if (EXPECTED_CHAIN_ID && chainId && chainId !== EXPECTED_CHAIN_ID) { setError('Wrong network'); setNfts([]); return; }
    const expectedOwned = Number(mintedCountData || 0);
    if (expectedOwned === 0) { setNfts([]); return; }
    const nextTokenId = Number(nextTokenIdData);
    setLoading(true); setError(null);
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();
    const signal = abortRef.current.signal;

    async function scanTokens() {
      const found = [];
      for (let tokenId = 1; tokenId < nextTokenId; tokenId++) {
        try {
          const owner = await publicClient.readContract({ address: CONTRACT_ADDRESS, abi: abiJson.abi, functionName: 'ownerOf', args: [BigInt(tokenId)] });
          if (owner && owner.toLowerCase() === address.toLowerCase()) {
            let tokenURI = '';
            try { tokenURI = await publicClient.readContract({ address: CONTRACT_ADDRESS, abi: abiJson.abi, functionName: 'tokenURI', args: [BigInt(tokenId)] }); } catch {}
            let resumeData = { name: `Token #${tokenId}`, education: [], experience: [], skills: [], projects: [] };
            if (tokenURI) {
              try {
                const res = await fetch(ipfsToHttp(tokenURI), { signal });
                if (res.ok) {
                  const meta = await res.json();
                  const nameRaw = meta.name || '';
                  const cleanName = nameRaw.replace(/^Resume NFT - /i, '').trim();
                  const props = meta.properties || {};
                  resumeData = { name: cleanName, photo: null, education: props.education || [], experience: props.experience || [], skills: props.skills || (meta.attributes?.find(a => a.trait_type === 'Skills')?.value?.split(',').map(s=>s.trim()).filter(Boolean) || []), projects: props.projects || [] };
                }
              } catch (e) { if (e.name === 'AbortError') return []; }
            }
            found.push({ tokenId: String(tokenId), resume: resumeData, opensea: `https://testnets.opensea.io/assets/sepolia/${CONTRACT_ADDRESS}/${tokenId}`, explorer: `https://sepolia.etherscan.io/token/${CONTRACT_ADDRESS}?a=${address}` });
            if (found.length >= expectedOwned) break;
          }
        } catch {}
      }
      return found;
    }

    async function logsFallback() {
      const eventAbi = abiJson.abi.find(e => e.type === 'event' && e.name === 'ResumeMinted');
      if (!eventAbi) return [];
      try {
        const logs = await publicClient.getLogs({ address: CONTRACT_ADDRESS, event: eventAbi, fromBlock: 0n, toBlock: 'latest' });
        const mine = logs.filter(l => l.args && l.args.to && l.args.to.toLowerCase() === address.toLowerCase());
        const entries = await Promise.all(mine.map(async l => {
          const tokenId = Number(l.args.tokenId);
            let tokenURI = '';
            try { tokenURI = await publicClient.readContract({ address: CONTRACT_ADDRESS, abi: abiJson.abi, functionName: 'tokenURI', args: [BigInt(tokenId)] }); } catch {}
            let resumeData = { name: `Token #${tokenId}`, education: [], experience: [], skills: [], projects: [] };
            if (tokenURI) {
              try {
                const res = await fetch(ipfsToHttp(tokenURI), { signal });
                if (res.ok) {
                  const meta = await res.json();
                  const nameRaw = meta.name || '';
                  const cleanName = nameRaw.replace(/^Resume NFT - /i, '').trim();
                  const props = meta.properties || {};
                  resumeData = { name: cleanName, photo: null, education: props.education || [], experience: props.experience || [], skills: props.skills || (meta.attributes?.find(a => a.trait_type === 'Skills')?.value?.split(',').map(s=>s.trim()).filter(Boolean) || []), projects: props.projects || [] };
                }
              } catch {}
            }
            return { tokenId: String(tokenId), resume: resumeData, opensea: `https://testnets.opensea.io/assets/sepolia/${CONTRACT_ADDRESS}/${tokenId}`, explorer: `https://sepolia.etherscan.io/token/${CONTRACT_ADDRESS}?a=${address}` };
        }));
        entries.sort((a,b)=>Number(a.tokenId)-Number(b.tokenId));
        return entries;
      } catch { return []; }
    }

    (async () => {
      try {
        let list = await scanTokens();
        if (list.length === 0) list = await logsFallback();
        setNfts(list);
      } catch (e) { setError(e.message || 'Failed to load NFTs'); }
      finally { setLoading(false); }
    })();

    return () => { if (abortRef.current) abortRef.current.abort(); };
  }, [address, isConnected, chainId, nextTokenIdData, mintedCountData, publicClient]);

  if (!t) return null;

  return (
    <div className="w-full max-w-5xl mx-auto mt-12">
      <h1 className="text-3xl font-bold mb-8 text-center bg-gradient-to-r from-indigo-500 via-pink-500 to-yellow-400 bg-clip-text text-transparent">{t.dashboard.title}</h1>
      {EXPECTED_CHAIN_ID && chainId && chainId !== EXPECTED_CHAIN_ID && (
        <div className="mb-4 text-center text-amber-600 text-sm">Wrong network. Switch to chain ID {EXPECTED_CHAIN_ID}.</div>
      )}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...Array(3)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : error ? (
        <div className="text-center text-red-500 text-sm">{error}</div>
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
              <div className="absolute top-4 right-4 flex flex-col gap-2">
                <a
                  href={nft.opensea}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-xs font-medium shadow hover:bg-indigo-700 transition-all"
                >
                  {t.dashboard.viewOpenSea}
                </a>
                <a
                  href={nft.explorer}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 bg-gray-700 text-white rounded-lg text-xs font-medium shadow hover:bg-gray-800 transition-all"
                >
                  Etherscan
                </a>
                <span className="text-[10px] text-gray-600 dark:text-gray-300 text-center">#{nft.tokenId}</span>
              </div>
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
