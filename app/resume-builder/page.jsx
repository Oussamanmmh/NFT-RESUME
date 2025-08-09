import dynamic from 'next/dynamic';
import { Suspense } from 'react';

const ResumeBuilder = dynamic(() => import('../../components/ResumeBuilder'), { ssr: false });

export default function ResumeBuilderPage() {
  return (
    <Suspense fallback={<div className="w-full flex justify-center items-center min-h-[60vh]">Loading...</div>}>
      <ResumeBuilder />
    </Suspense>
  );
}
