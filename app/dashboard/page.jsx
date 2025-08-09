import dynamic from 'next/dynamic';
import { Suspense } from 'react';

const Dashboard = dynamic(() => import('../../components/Dashboard'), { ssr: false });

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="w-full flex justify-center items-center min-h-[60vh]">Loading...</div>}>
      <Dashboard />
    </Suspense>
  );
}
