"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { ADMIN_ID } from '@/lib/constants';
import { Loader2 } from 'lucide-react';

export default function MasterAdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useUser();

  useEffect(() => {
    if (!loading) {
      if (!user || user.uid !== ADMIN_ID) {
        router.push('/');
      }
    }
  }, [user, loading, router]);

  if (loading || !user || user.uid !== ADMIN_ID) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      {children}
    </div>
  );
}
