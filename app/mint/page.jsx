import dynamic from 'next/dynamic';
import { Suspense } from 'react';

const MintResume = dynamic(() => import('../../components/MintResume'), { ssr: false });

export default function MintPage() {
  return (
    <Suspense fallback={<div className="w-full flex justify-center items-center min-h-[60vh]">Loading...</div>}>
      <MintResume />
    </Suspense>
  );
}
