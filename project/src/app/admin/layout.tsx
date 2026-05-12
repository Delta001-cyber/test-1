
"use client";

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Users, 
  CreditCard, 
  Megaphone, 
  BarChart3, 
  LayoutDashboard,
  LogOut,
  Loader2,
  Package
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { profile, loading } = useUser();

  useEffect(() => {
    if (!loading && profile?.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [profile, loading, router]);

  if (loading || profile?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground font-bold">Verifying Admin Access...</p>
        </div>
      </div>
    );
  }

  const navItems = [
    { label: 'Platform Overview', icon: BarChart3, href: '/admin' },
    { label: 'Merchants', icon: Users, href: '/admin/users' },
    { label: 'Pending Payments', icon: CreditCard, href: '/admin/payments' },
    { label: 'Broadcast Center', icon: Megaphone, href: '/admin/broadcast' },
  ];

  return (
    <div className="min-h-screen bg-[#050505] flex text-white font-['Tajawal']">
      {/* Admin Sidebar */}
      <aside className="w-72 border-r border-white/5 bg-black/40 backdrop-blur-xl p-6 flex flex-col sticky top-0 h-screen">
        <Link href="/admin" className="flex items-center gap-3 mb-12">
          <div className="bg-primary p-2 rounded-xl">
            <ShieldCheck className="h-6 w-6 text-black" />
          </div>
          <div>
            <h1 className="font-black text-xl tracking-tighter uppercase">GerantDZ</h1>
            <p className="text-[10px] font-black text-primary/60 tracking-[0.3em] uppercase">Super Admin</p>
          </div>
        </Link>

        <nav className="space-y-2 flex-1">
          {navItems.map((item) => (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300",
                pathname === item.href 
                  ? "bg-white text-black shadow-[0_0_30px_rgba(255,255,255,0.1)]" 
                  : "text-muted-foreground hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="font-bold text-sm">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="pt-6 border-t border-white/5 space-y-4">
          <Link href="/dashboard">
            <Button variant="outline" className="w-full justify-start gap-3 rounded-2xl border-white/5 hover:bg-white/5">
              <LayoutDashboard className="h-5 w-5" /> Back to Merchant View
            </Button>
          </Link>
          <Button variant="ghost" className="w-full justify-start gap-3 rounded-2xl text-rose-500 hover:bg-rose-500/5 font-bold">
            <LogOut className="h-5 w-5" /> Sign Out
          </Button>
        </div>
      </aside>

      {/* Admin Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-12 bg-black/20 backdrop-blur-sm">
          <h2 className="text-sm font-black uppercase tracking-widest text-muted-foreground">System Administration</h2>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-bold">{profile?.displayName || 'Admin'}</p>
              <p className="text-[10px] text-primary font-black uppercase tracking-tighter">Root Access</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
              <ShieldCheck className="h-6 w-6 text-primary" />
            </div>
          </div>
        </header>

        <div className="p-12 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
