'use client';
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useAccount, useContractRead, useContractWrite, useWaitForTransaction, useContractEvent } from 'wagmi';
import { toast } from 'react-hot-toast';
import ResumeCard from './ResumeCard';
import ResumeForm from './ResumeForm';
import abiJson from '../abi/ResumeNFT.json';

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_RESUME_NFT_CONTRACT;
const CHAIN_ID = Number(process.env.NEXT_PUBLIC_CHAIN_ID || 0);

async function uploadMetadata(resume) {
  const res = await fetch('/api/upload-metadata', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resume })
  });
  if (!res.ok) {
    let data = {};
    try { data = await res.json(); } catch {}
    throw new Error(data.error || 'Upload failed');
  }
  const data = await res.json();
  return data.tokenURI;
}

export default function MintResume() {
  const { address, isConnected, chainId } = useAccount();
  const [resume, setResume] = useState({
    name: '',
    photo: null,
    education: [],
    experience: [],
    skills: [],
    projects: []
  });

  const contractConfig = useMemo(() => ({ address: CONTRACT_ADDRESS, abi: abiJson.abi }), []);

  const { data: mintedCount } = useContractRead({
    ...contractConfig,
    functionName: 'minted',
    args: address ? [address] : undefined,
    enabled: !!address && !!CONTRACT_ADDRESS,
    watch: true
  });
  const { data: maxPerWallet } = useContractRead({
    ...contractConfig,
    functionName: 'maxPerWallet',
    enabled: !!CONTRACT_ADDRESS,
    watch: true
  });
  const { data: owner } = useContractRead({
    ...contractConfig,
    functionName: 'owner',
    enabled: !!CONTRACT_ADDRESS,
    watch: true
  });

  const { write: writeMint, data: txData, isLoading: isWriting } = useContractWrite({
    ...contractConfig,
    functionName: 'mintResume'
  });
  const txHash = txData?.hash;
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransaction({
    hash: txHash
  });

  // Admin: setMaxPerWallet
  const { write: writeSetMax, data: setMaxTxData, isLoading: isSettingMax } = useContractWrite({
    ...contractConfig,
    functionName: 'setMaxPerWallet'
  });
  const setMaxTxHash = setMaxTxData?.hash;
  useWaitForTransaction({ hash: setMaxTxHash });
  const [newMax, setNewMax] = useState('');

  // Listen to contract mint event
  useContractEvent({
    address: CONTRACT_ADDRESS,
    abi: abiJson.abi,
    eventName: 'ResumeMinted',
    listener: (logs) => {
      toast.dismiss();
      toast.success('Resume NFT minted!');
    }
  });
  useContractEvent({
    address: CONTRACT_ADDRESS,
    abi: abiJson.abi,
    eventName: 'MaxPerWalletUpdated',
    listener: (logs) => {
      toast.success('Mint limit updated');
      setNewMax('');
    }
  });

  const overLimit = (typeof maxPerWallet !== 'undefined' && Number(maxPerWallet) > 0 && mintedCount !== undefined)
    ? Number(mintedCount || 0) >= Number(maxPerWallet)
    : false;
  const wrongNetwork = CHAIN_ID && chainId && CHAIN_ID !== chainId;

  async function handleMint() {
    if (!isConnected) { toast.error('Connect your wallet first'); return; }
    if (wrongNetwork) { toast.error('Switch network'); return; }
    if (!CONTRACT_ADDRESS) { toast.error('Contract address missing'); return; }
    if (overLimit) { toast.error('Mint limit reached'); return; }

    try {
      toast.dismiss();
      toast.loading('Uploading metadata to IPFS (Pinata)...');
      const tokenURI = await uploadMetadata(resume);
      toast.dismiss();
      toast.loading('Submitting mint transaction...');
      writeMint({ args: [tokenURI] });
    } catch (e) {
      toast.dismiss();
      toast.error(e.message || 'Mint failed');
    }
  }

  function handleUpdateMax(e) {
    e.preventDefault();
    if (!owner || owner.toLowerCase() !== address?.toLowerCase()) {
      toast.error('Not contract owner');
      return;
    }
    const val = Number(newMax);
    if (!Number.isFinite(val) || val <= 0) {
      toast.error('Enter a valid positive number');
      return;
    }
    if (maxPerWallet && val === Number(maxPerWallet)) {
      toast.error('Value unchanged');
      return;
    }
    writeSetMax({ args: [BigInt(val)] });
  }

  if (!abiJson?.abi) return null;

  return (
    <div className="w-full max-w-5xl mx-auto mt-12 flex flex-col items-center gap-10">
      <div className="grid md:grid-cols-2 gap-10 w-full items-start">
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="order-2 md:order-1">
          <ResumeForm initial={resume} onChange={setResume} />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="order-1 md:order-2">
          <ResumeCard resume={resume} />
        </motion.div>
      </div>
      <button
        onClick={handleMint}
        disabled={isWriting || isConfirming || overLimit || wrongNetwork}
        className="px-8 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-yellow-400 text-white font-semibold shadow-lg hover:from-pink-600 hover:to-yellow-500 transition-all text-lg disabled:opacity-60"
      >
        {wrongNetwork ? 'Wrong Network' : overLimit ? 'Limit Reached' : isWriting || isConfirming ? 'Minting...' : isConfirmed ? 'Minted!' : 'Mint Resume NFT'}
      </button>
      <div className="text-sm text-gray-500 dark:text-gray-400 space-y-1">
        {(typeof mintedCount !== 'undefined') && (typeof maxPerWallet !== 'undefined') && Number(maxPerWallet) > 0 && (
          <p>Minted: {Number(mintedCount)} / {Number(maxPerWallet)}</p>
        )}
        {txHash && (
          <p className="truncate max-w-xs">Tx: <a href={`https://sepolia.etherscan.io/tx/${txHash}`} target="_blank" className="underline">{txHash.slice(0,10)}...</a></p>
        )}
        {owner && address && owner.toLowerCase() === address.toLowerCase() && (
          <form onSubmit={handleUpdateMax} className="mt-3 flex flex-col gap-2 p-3 border rounded-md bg-white/40 dark:bg-gray-800/40">
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium">Update Limit</label>
              <input
                type="number"
                min={1}
                value={newMax}
                onChange={e => setNewMax(e.target.value)}
                className="w-24 px-2 py-1 text-sm rounded border bg-white dark:bg-gray-700"
                placeholder={maxPerWallet ? Number(maxPerWallet) : 'New'}
              />
              <button
                type="submit"
                disabled={isSettingMax}
                className="px-3 py-1 text-xs rounded bg-indigo-500 text-white disabled:opacity-60"
              >{isSettingMax ? 'Updating...' : 'Set'}</button>
            </div>
            {setMaxTxHash && (
              <a href={`https://sepolia.etherscan.io/tx/${setMaxTxHash}`} target="_blank" className="text-[10px] underline truncate">Update Tx: {setMaxTxHash.slice(0,10)}...</a>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
