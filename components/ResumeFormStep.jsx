'use client';
import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from './Providers';
import { useAccount, useContractRead, useContractWrite, useWaitForTransaction, useContractEvent } from 'wagmi';
import { toast } from 'react-hot-toast';
import abiJson from '../abi/ResumeNFT.json';

const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_RESUME_NFT_CONTRACT;
const CHAIN_ID = Number(process.env.NEXT_PUBLIC_CHAIN_ID || 0);

// Shared input styles for light/dark mode clarity
const inputClass = "px-4 py-2 rounded-lg border bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition";

async function uploadMetadata(form) {
  const res = await fetch('/api/upload-metadata', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resume: form })
  });
  if (!res.ok) {
    let data = {}; try { data = await res.json(); } catch {}
    throw new Error(data.error || 'Upload failed');
  }
  const data = await res.json();
  return data.tokenURI;
}

export default function ResumeFormStep({ step, form, updateForm, next, prev, isLast, isFirst }) {
  const fileInput = useRef();
  const { t } = useLanguage();
  const { address, isConnected, chainId } = useAccount();

  const { data: mintedCount } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: abiJson.abi,
    functionName: 'minted',
    args: address ? [address] : undefined,
    enabled: !!address && !!CONTRACT_ADDRESS,
    watch: true
  });
  const { data: maxPerWallet } = useContractRead({
    address: CONTRACT_ADDRESS,
    abi: abiJson.abi,
    functionName: 'maxPerWallet',
    enabled: !!CONTRACT_ADDRESS,
    watch: true
  });

  const { write: writeMint, data: txData, isLoading: isWriting } = useContractWrite({
    address: CONTRACT_ADDRESS,
    abi: abiJson.abi,
    functionName: 'mintResume'
  });
  const txHash = txData?.hash;
  const { isLoading: isConfirming, isSuccess: isConfirmed } = useWaitForTransaction({ hash: txHash });

  useContractEvent({
    address: CONTRACT_ADDRESS,
    abi: abiJson.abi,
    eventName: 'ResumeMinted',
    listener: () => {
      toast.dismiss();
      toast.success(t.builder?.mintSuccess || 'Resume NFT minted!');
    }
  });

  const overLimit = (maxPerWallet && Number(maxPerWallet) > 0 && mintedCount !== undefined)
    ? Number(mintedCount || 0) >= Number(maxPerWallet)
    : false;
  const wrongNetwork = CHAIN_ID && chainId && CHAIN_ID !== chainId;

  async function handleMint() {
    if (!isConnected) { toast.error(t.builder?.connectWallet || 'Connect your wallet first'); return; }
    if (wrongNetwork) { toast.error(t.builder?.wrongNetwork || 'Switch network'); return; }
    if (!CONTRACT_ADDRESS) { toast.error('Contract address missing'); return; }
    if (overLimit) { toast.error(t.builder?.limitReached || 'Mint limit reached'); return; }
    if (!form.name) { toast.error(t.builder?.missingName || 'Name required'); return; }

    try {
      toast.dismiss();
      toast.loading(t.builder?.uploading || 'Uploading metadata...');
      const tokenURI = await uploadMetadata(form);
      toast.dismiss();
      toast.loading(t.builder?.minting || 'Submitting transaction...');
      writeMint({ args: [tokenURI] });
    } catch (e) {
      toast.dismiss();
      toast.error(e.message || 'Mint failed');
    }
  }

  if (!t) return null;

  // Step content definitions
  const steps = [
    // Personal
    <div className="flex flex-col gap-6" key="personal">
      <div>
        <label className="block text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">{t.builder?.fullName || 'Full Name'}</label>
        <input
          type="text"
          className={`${inputClass} w-full`}
          value={form.name}
          onChange={e => updateForm({ name: e.target.value })}
          placeholder={t.builder?.yourName || 'Your Name'}
        />
      </div>
      <div>
        <label className="block text-lg font-semibold mb-2 text-gray-900 dark:text-gray-100">{t.builder?.profilePhoto || 'Profile Photo'}</label>
        <input
          type="file"
          accept="image/*"
          ref={fileInput}
          className="block w-full text-sm text-gray-600 dark:text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border file:border-gray-200 dark:file:border-gray-700 file:text-sm file:font-semibold file:bg-white dark:file:bg-gray-800 file:text-gray-700 dark:file:text-gray-200 hover:file:bg-gray-50 dark:hover:file:bg-gray-700"
          onChange={e => updateForm({ photo: e.target.files[0] })}
        />
        {form.photo && (
          <img src={URL.createObjectURL(form.photo)} alt="Profile Preview" className="mt-4 w-24 h-24 rounded-full object-cover border-2 border-blue-400" />
        )}
      </div>
    </div>,
    // Education
    <EducationStep form={form} updateForm={updateForm} t={t} key="education" />,
    // Experience
    <ExperienceStep form={form} updateForm={updateForm} t={t} key="experience" />,
    // Skills
    <SkillsStep form={form} updateForm={updateForm} t={t} key="skills" />,
    // Projects
    <ProjectsStep form={form} updateForm={updateForm} t={t} key="projects" />,
    // Preview + Mint
    <PreviewStep
      key="preview"
      form={form}
      t={t}
      handleMint={handleMint}
      mintedCount={mintedCount}
      maxPerWallet={maxPerWallet}
      txHash={txHash}
      isWriting={isWriting}
      isConfirming={isConfirming}
      isConfirmed={isConfirmed}
      overLimit={overLimit}
      wrongNetwork={wrongNetwork}
    />,
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      {steps[step]}
      <div className="flex justify-between mt-10">
        <button
          onClick={prev}
          disabled={isFirst}
          className="px-6 py-2 rounded-lg font-semibold bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-200 disabled:opacity-50"
        >
          {t.builder?.back || 'Back'}
        </button>
        {step < steps.length - 1 && (
          <button
            onClick={next}
            disabled={false}
            className="px-6 py-2 rounded-lg font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-all disabled:opacity-50"
          >
            {t.builder?.next || 'Next'}
          </button>
        )}
      </div>
    </motion.div>
  );
}

// --- Substeps as components ---
function EducationStep({ form, updateForm, t }) {
  const add = () => updateForm({ education: [...form.education, { school: '', degree: '', year: '' }] });
  const update = (i, field, value) => {
    const arr = [...form.education];
    arr[i][field] = value;
    updateForm({ education: arr });
  };
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        {form.education.map((ed, i) => (
          <div key={i} className="flex gap-2 items-center">
            <input type="text" placeholder={t.builder?.school || 'School'} value={ed.school} onChange={e => update(i, 'school', e.target.value)} className={`${inputClass} w-1/3`} />
            <input type="text" placeholder={t.builder?.degree || 'Degree'} value={ed.degree} onChange={e => update(i, 'degree', e.target.value)} className={`${inputClass} w-1/3`} />
            <input type="text" placeholder={t.builder?.year || 'Year'} value={ed.year} onChange={e => update(i, 'year', e.target.value)} className={`${inputClass} w-1/4`} />
          </div>
        ))}
      </div>
      <button onClick={add} className="px-4 py-2 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 rounded-lg font-medium w-fit border border-blue-200 dark:border-blue-800">+ {t.builder?.addEducation || 'Add Education'}</button>
    </div>
  );
}

function ExperienceStep({ form, updateForm, t }) {
  const add = () => updateForm({ experience: [...form.experience, { company: '', role: '', duration: '' }] });
  const update = (i, field, value) => {
    const arr = [...form.experience];
    arr[i][field] = value;
    updateForm({ experience: arr });
  };
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        {form.experience.map((ex, i) => (
          <div key={i} className="flex gap-2 items-center">
            <input type="text" placeholder={t.builder?.company || 'Company'} value={ex.company} onChange={e => update(i, 'company', e.target.value)} className={`${inputClass} w-1/3`} />
            <input type="text" placeholder={t.builder?.role || 'Role'} value={ex.role} onChange={e => update(i, 'role', e.target.value)} className={`${inputClass} w-1/3`} />
            <input type="text" placeholder={t.builder?.duration || 'Duration'} value={ex.duration} onChange={e => update(i, 'duration', e.target.value)} className={`${inputClass} w-1/4`} />
          </div>
        ))}
      </div>
      <button onClick={add} className="px-4 py-2 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 rounded-lg font-medium w-fit border border-blue-200 dark:border-blue-800">+ {t.builder?.addExperience || 'Add Experience'}</button>
    </div>
  );
}

function SkillsStep({ form, updateForm, t }) {
  const add = (e) => {
    e.preventDefault();
    const val = e.target.skill.value.trim();
    if (val && !form.skills.includes(val)) {
      updateForm({ skills: [...form.skills, val] });
      e.target.reset();
    }
  };
  const remove = (i) => {
    const arr = [...form.skills];
    arr.splice(i, 1);
    updateForm({ skills: arr });
  };
  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={add} className="flex gap-2">
        <input name="skill" type="text" placeholder={t.builder?.addSkillPlaceholder || 'Add skill...'} className={`${inputClass} w-2/3`} />
        <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium">{t.builder?.add || 'Add'}</button>
      </form>
      <div className="flex flex-wrap gap-2">
        {form.skills.map((skill, i) => (
          <span key={i} className="px-3 py-1 rounded-full flex items-center gap-1 bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20">
            {skill}
            <button type="button" onClick={() => remove(i)} className="ml-1 text-xs text-red-500 hover:text-red-400">×</button>
          </span>
        ))}
      </div>
    </div>
  );
}

function ProjectsStep({ form, updateForm, t }) {
  const add = () => updateForm({ projects: [...form.projects, { title: '', description: '', link: '' }] });
  const update = (i, field, value) => {
    const arr = [...form.projects];
    arr[i][field] = value;
    updateForm({ projects: arr });
  };
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        {form.projects.map((pr, i) => (
          <div key={i} className="flex gap-2 items-center">
            <input type="text" placeholder={t.builder?.title || 'Title'} value={pr.title} onChange={e => update(i, 'title', e.target.value)} className={`${inputClass} w-1/3`} />
            <input type="text" placeholder={t.builder?.description || 'Description'} value={pr.description} onChange={e => update(i, 'description', e.target.value)} className={`${inputClass} w-1/3`} />
            <input type="text" placeholder={t.builder?.link || 'Link'} value={pr.link} onChange={e => update(i, 'link', e.target.value)} className={`${inputClass} w-1/4`} />
          </div>
        ))}
      </div>
      <button onClick={add} className="px-4 py-2 bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 rounded-lg font-medium w-fit border border-blue-200 dark:border-blue-800">+ {t.builder?.addProject || 'Add Project'}</button>
    </div>
  );
}

function PreviewStep({ form, t, handleMint, mintedCount, maxPerWallet, txHash, isWriting, isConfirming, isConfirmed, overLimit, wrongNetwork }) {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm p-8">
        <div className="flex flex-col items-center gap-2">
          {form.photo && <img src={URL.createObjectURL(form.photo)} alt={t.builder?.profile || 'Profile'} className="w-24 h-24 rounded-full object-cover border-2 border-blue-400 mb-2" />}
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{form.name || t.builder?.yourName || 'Unnamed'}</h2>
        </div>
        <div className="mt-6">
          <h3 className="font-semibold text-lg mb-2 text-gray-900 dark:text-gray-100">{t.builder?.education || 'Education'}</h3>
          <ul className="list-disc ml-6 text-gray-700 dark:text-gray-300">
            {form.education.map((ed, i) => (
              <li key={i}>{ed.degree} {t.builder?.at || 'at'} {ed.school} ({ed.year})</li>
            ))}
          </ul>
        </div>
        <div className="mt-4">
          <h3 className="font-semibold text-lg mb-2 text-gray-900 dark:text-gray-100">{t.builder?.experience || 'Experience'}</h3>
          <ul className="list-disc ml-6 text-gray-700 dark:text-gray-300">
            {form.experience.map((ex, i) => (
              <li key={i}>{ex.role} {t.builder?.at || 'at'} {ex.company} ({ex.duration})</li>
            ))}
          </ul>
        </div>
        <div className="mt-4">
          <h3 className="font-semibold text-lg mb-2 text-gray-900 dark:text-gray-100">{t.builder?.skills || 'Skills'}</h3>
          <div className="flex flex-wrap gap-2">
            {form.skills.map((skill, i) => (
              <span key={i} className="bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20 px-3 py-1 rounded-full">{skill}</span>
            ))}
          </div>
        </div>
        <div className="mt-4">
          <h3 className="font-semibold text-lg mb-2 text-gray-900 dark:text-gray-100">{t.builder?.projects || 'Projects'}</h3>
          <ul className="list-disc ml-6 text-gray-700 dark:text-gray-300">
            {form.projects.map((pr, i) => (
              <li key={i}><span className="font-medium text-gray-900 dark:text-gray-100">{pr.title}</span>: {pr.description} {pr.link && (<a href={pr.link} className="text-blue-500 underline ml-1" target="_blank" rel="noopener noreferrer">[Link]</a>)}</li>
            ))}
          </ul>
        </div>
        <div className="mt-8 flex flex-col items-center gap-3">
          <button
            onClick={handleMint}
            disabled={isWriting || isConfirming || overLimit || wrongNetwork}
            className="w-full px-6 py-3 rounded-lg font-semibold bg-gradient-to-r from-pink-500 to-yellow-400 text-white shadow hover:from-pink-600 hover:to-yellow-500 disabled:opacity-60"
          >
            {wrongNetwork ? (t.builder?.wrongNetwork || 'Wrong Network') : overLimit ? (t.builder?.limitReached || 'Limit Reached') : (isWriting || isConfirming) ? (t.builder?.minting || 'Minting...') : isConfirmed ? (t.builder?.minted || 'Minted!') : (t.builder?.mintResume || 'Mint Resume NFT')}
          </button>
          {(typeof mintedCount !== 'undefined') && (typeof maxPerWallet !== 'undefined') && (
            <p className="text-xs text-gray-500 dark:text-gray-400">{t.builder?.minted || 'Minted'}: {Number(mintedCount)} / {Number(maxPerWallet)}</p>
          )}
          {txHash && (
            <p className="text-xs truncate w-full text-center"><a href={`https://sepolia.etherscan.io/tx/${txHash}`} target="_blank" className="underline">{txHash.slice(0,10)}...</a></p>
          )}
        </div>
      </div>
    </div>
  );
}
