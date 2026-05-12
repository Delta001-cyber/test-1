"use client";

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Package, 
  LayoutDashboard, 
  ShoppingCart, 
  CreditCard, 
  Settings, 
  LogOut,
  Menu,
  X,
  Bell,
  Box,
  Users,
  Loader2,
  Megaphone,
  ShieldCheck,
  Clock,
  ExternalLink,
  Crown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, profile, loading } = useUser();
  const db = useFirestore();

  const configRef = useMemo(() => doc(db, 'config', 'global'), [db]);
  const { data: globalConfig } = useDoc(configRef);

  const navItems = [
    { label: 'نظرة عامة', icon: LayoutDashboard, href: '/dashboard', roles: ['owner', 'admin'] },
    { label: 'الطلبات', icon: ShoppingCart, href: '/dashboard/orders', roles: ['owner', 'employee', 'admin'] },
    { label: 'المخزون', icon: Box, href: '/dashboard/inventory', roles: ['owner', 'inventory_manager', 'admin'] },
    { label: 'الاشتراك', icon: CreditCard, href: '/pricing', roles: ['owner'] },
    { label: 'الإعدادات', icon: Settings, href: '/dashboard/settings', roles: ['owner', 'admin'] },
    { label: 'لوحة الإدارة', icon: ShieldCheck, href: '/gerant-master-panel', roles: ['admin'] },
  ];

  const userRole = profile?.role || 'owner';
  const filteredNavItems = navItems.filter(item => item.roles.includes(userRole));

  const isPendingVerification = profile?.subscriptionStatus === 'pending';
  const isPro = profile?.isPro === true;

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row font-['Tajawal'] text-right" dir="rtl">
      {/* Global Broadcast Banner */}
      {globalConfig?.announcement && (
        <div className={cn(
          "fixed top-0 left-0 right-0 z-[100] h-10 flex items-center justify-center px-4 text-xs font-black uppercase tracking-widest",
          globalConfig.announcementType === 'warning' ? "bg-amber-500 text-black" : 
          globalConfig.announcementType === 'success' ? "bg-emerald-500 text-white" : 
          "bg-blue-600 text-white"
        )}>
          <div className="container mx-auto flex items-center justify-center gap-3">
            <Megaphone className="h-4 w-4 shrink-0" />
            <span className="truncate">{globalConfig.announcement}</span>
          </div>
        </div>
      )}

      {/* Payment Pending Banner */}
      {isPendingVerification && !isPro && (
        <div className={cn(
          "fixed top-0 left-0 right-0 z-[110] h-12 bg-amber-600 text-white flex items-center justify-center px-4 text-xs font-black uppercase tracking-widest shadow-2xl shadow-amber-600/20",
          globalConfig?.announcement && "top-10"
        )}>
          <div className="container mx-auto flex items-center justify-center gap-3">
            <Clock className="h-4 w-4 animate-pulse" />
            <span>طلب الاشتراك قيد المراجعة. سيتم تفعيل مميزات البرو قريباً.</span>
            <Link href="https://wa.me/213550000000" target="_blank" className="underline flex items-center gap-1 hover:text-white/80 pr-2">
              تواصل معنا <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>
      )}

      {/* Mobile Navigation */}
      <div className={cn(
        "md:hidden flex items-center justify-between p-4 glass-panel sticky z-50 transition-all",
        (globalConfig?.announcement || (isPendingVerification && !isPro)) ? "top-20" : "top-0"
      )}>
        <Link href="/" className="flex items-center gap-2">
          <div className="bg-primary p-1 rounded-lg">
            <Package className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-bold tracking-tight">GerantDZ</span>
        </Link>
        <Button variant="ghost" size="icon" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
          {isSidebarOpen ? <X /> : <Menu />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 right-0 z-50 w-72 p-4 transition-transform duration-300 ease-in-out md:relative md:translate-x-0",
        isSidebarOpen ? "translate-x-0" : "translate-x-full",
        (globalConfig?.announcement || (isPendingVerification && !isPro)) && "pt-24"
      )}>
        <div className="h-full glass-panel rounded-[2.5rem] p-6 flex flex-col">
          <Link href="/" className="flex items-center gap-3 mb-12 px-2">
            <div className="bg-white p-1.5 rounded-xl">
              <Package className="h-6 w-6 text-black" />
            </div>
            <span className="font-bold text-xl tracking-tighter uppercase">GerantDZ</span>
          </Link>

          <nav className="space-y-2 flex-1">
            {filteredNavItems.map((item) => (
              <Link 
                key={item.href} 
                href={item.href}
                onClick={() => setIsSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 group",
                  pathname === item.href 
                    ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.15)]" 
                    : "text-muted-foreground hover:bg-white/5 hover:text-white"
                )}
              >
                <item.icon className={cn("h-5 w-5", pathname === item.href ? "text-black" : "group-hover:text-white")} />
                <span className="font-bold text-sm tracking-wide">{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="pt-6 mt-6 border-t border-white/5 space-y-4">
            <div className="flex items-center gap-3 px-2">
              <Avatar className="h-10 w-10 border border-white/10 ring-1 ring-primary/10">
                <AvatarImage src={profile?.photoURL} />
                <AvatarFallback>{profile?.displayName?.[0] || user?.email?.[0] || 'U'}</AvatarFallback>
              </Avatar>
              <div className="flex-1 overflow-hidden text-right">
                <p className="text-sm font-bold truncate">{profile?.displayName || user?.email?.split('@')[0] || 'مستخدم'}</p>
                <p className="text-xs text-muted-foreground truncate font-medium uppercase tracking-tighter">
                  {userRole === 'admin' ? 'مدير النظام' : userRole === 'owner' ? 'المالك' : 'موظف'}
                </p>
              </div>
            </div>
            <Button variant="ghost" className="w-full justify-start gap-3 rounded-2xl text-muted-foreground hover:text-destructive hover:bg-destructive/5 font-bold">
              <LogOut className="h-5 w-5" /> تسجيل الخروج
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className={cn(
        "flex-1 flex flex-col min-h-screen overflow-hidden",
        (globalConfig?.announcement || (isPendingVerification && !isPro)) && "pt-12"
      )}>
        <header className="hidden md:flex h-20 items-center justify-between px-8 lg:px-12 border-b border-white/[0.03]">
          <div className="flex items-center gap-4">
            <h2 className="text-sm font-bold text-muted-foreground uppercase tracking-widest">لوحة التحكم</h2>
            <div className="h-4 w-px bg-white/10" />
            <span className="text-sm font-bold">{profile?.displayName || 'GerantDZ'} Workspace</span>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/5">
              <Bell className="h-5 w-5" />
            </Button>
            <div className="h-8 w-px bg-white/10 mx-2" />
            {isPro ? (
              <Badge className="bg-emerald-600 text-white px-6 py-2 rounded-full font-black text-[10px] uppercase tracking-widest gap-2">
                <Crown className="h-3 w-3" /> باقة برو نشطة
              </Badge>
            ) : (
              <Link href="/pricing">
                <Button className="rounded-full px-8 h-10 font-black text-[10px] uppercase tracking-widest bg-white text-black hover:bg-white/90">
                  {isPendingVerification ? 'قيد المراجعة' : 'ترقية الحساب'}
                </Button>
              </Link>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-8 lg:p-12">
          {loading ? (
            <div className="h-full w-full flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            children
          )}
        </div>
      </main>
    </div>
  );
}
