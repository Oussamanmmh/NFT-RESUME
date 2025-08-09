import dynamic from 'next/dynamic';
import { Suspense } from 'react';

const HeroSection = dynamic(() => import('../components/HeroSection'), { ssr: false });

export default function Home() {
  return (
    <Suspense fallback={<div className="w-full flex justify-center items-center min-h-[60vh]">Loading...</div>}>
      <HeroSection />
    </Suspense>
  );
}
