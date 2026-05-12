"use client";

import { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  ShoppingCart, 
  DollarSign,
  Percent,
  Calendar as CalendarIcon,
  ChevronDown,
  Loader2,
  Truck,
  Package
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';

const REVENUE_DATA = [
  { month: 'جانفي', revenue: 450000, profit: 120000 },
  { month: 'فيفري', revenue: 520000, profit: 145000 },
  { month: 'مارس', revenue: 480000, profit: 110000 },
  { month: 'أفريل', revenue: 610000, profit: 180000 },
  { month: 'ماي', revenue: 750000, profit: 220000 },
  { month: 'جوان', revenue: 680000, profit: 195000 },
];

export default function DashboardPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [dateRange, setDateRange] = useState('آخر 30 يوم');

  const ordersQuery = useMemo(() => {
    if (!db || !user?.uid) return null;
    return query(collection(db, 'users', user.uid, 'orders'), orderBy('createdAt', 'desc'));
  }, [db, user?.uid]);

  const { data: orders, loading: ordersLoading } = useCollection(ordersQuery);

  const stats = useMemo(() => {
    if (!orders) return { totalRevenue: 0, totalShipping: 0, netProfit: 0, returnRate: 0 };
    
    const revenue = orders.filter(o => o.status !== 'returned').reduce((acc, o) => acc + (o.totalAmount || 0), 0);
    const shipping = orders.reduce((acc, o) => acc + (o.shippingCost || 0), 0);
    const cost = orders.reduce((acc, o) => {
      const itemsCost = o.items?.reduce((ia, item) => ia + ((item.costAtSale || 0) * (item.quantity || 1)), 0) || 0;
      return acc + itemsCost;
    }, 0);
    
    const returnedCount = orders.filter(o => o.status === 'returned').length;
    const rate = orders.length > 0 ? (returnedCount / orders.length) * 100 : 0;
    
    return {
      totalRevenue: revenue,
      totalShipping: shipping,
      netProfit: revenue - cost - shipping,
      returnRate: rate
    };
  }, [orders]);

  const topWilayas = useMemo(() => {
    if (!orders) return [];
    const counts: Record<string, number> = {};
    orders.forEach(o => {
      counts[o.wilaya] = (counts[o.wilaya] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, sales: count }));
  }, [orders]);

  if (ordersLoading) {
    return (
      <div className="h-full w-full flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 font-['Tajawal']">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">التحليلات المالية</h1>
          <p className="text-muted-foreground text-sm">تتبع الأرباح، معدلات الإرجاع، وأداء الولايات.</p>
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="glass-card h-12 rounded-2xl gap-2 font-bold px-6">
              <CalendarIcon className="h-4 w-4" /> {dateRange} <ChevronDown className="h-4 w-4 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="glass-panel border-white/10 rounded-2xl p-2 min-w-[160px]">
            <DropdownMenuItem className="rounded-xl cursor-pointer py-3" onClick={() => setDateRange('اليوم')}>اليوم</DropdownMenuItem>
            <DropdownMenuItem className="rounded-xl cursor-pointer py-3" onClick={() => setDateRange('آخر 7 أيام')}>آخر 7 أيام</DropdownMenuItem>
            <DropdownMenuItem className="rounded-xl cursor-pointer py-3" onClick={() => setDateRange('آخر 30 يوم')}>آخر 30 يوم</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="glass-card border-white/5 relative overflow-hidden group">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">إجمالي الإيرادات</p>
                <h3 className="text-2xl font-black">{stats.totalRevenue.toLocaleString()} دج</h3>
              </div>
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                <ShoppingCart className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-primary/20" />
        </Card>

        <Card className="glass-card border-white/5 relative overflow-hidden group">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">تكاليف الشحن</p>
                <h3 className="text-2xl font-black">{stats.totalShipping.toLocaleString()} دج</h3>
              </div>
              <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                <Truck className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500/20" />
        </Card>

        <Card className="glass-card border-white/5 relative overflow-hidden group">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase text-emerald-400 tracking-widest">صافي الأرباح</p>
                <h3 className="text-2xl font-black text-emerald-400">{stats.netProfit.toLocaleString()} دج</h3>
              </div>
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500/20" />
        </Card>

        <Card className="glass-card border-white/5 relative overflow-hidden group">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase text-rose-500 tracking-widest">معدل الإرجاع</p>
                <h3 className="text-2xl font-black text-rose-500">{stats.returnRate.toFixed(1)}%</h3>
              </div>
              <div className="h-10 w-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-500">
                <Percent className="h-5 w-5" />
              </div>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-rose-500/20" />
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="glass-card lg:col-span-3 border-white/5 overflow-hidden">
          <CardHeader className="p-8 border-b border-white/5 flex flex-row items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-accent" /> مقارنة الأداء الشهري
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-8 h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_DATA}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: 700 }} />
                <YAxis hide />
                <Tooltip contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }} />
                <Area type="monotone" dataKey="revenue" stroke="hsl(var(--accent))" fillOpacity={1} fill="url(#colorRev)" strokeWidth={3} />
                <Area type="monotone" dataKey="profit" stroke="hsl(var(--emerald-400))" fill="transparent" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="lg:col-span-1 space-y-6">
          <Card className="glass-card border-white/5">
            <CardHeader className="p-6 pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">أعلى 5 ولايات مبيعاً</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-white/5">
                {topWilayas.length > 0 ? topWilayas.map((w, i) => (
                  <div key={i} className="px-6 py-4 flex items-center justify-between">
                    <span className="text-xs font-bold">{w.name}</span>
                    <span className="text-xs font-black text-accent">{w.sales} طلب</span>
                  </div>
                )) : (
                  <div className="p-8 text-center text-xs text-muted-foreground italic">لا توجد بيانات متاحة</div>
                )}
              </div>
            </CardContent>
          </Card>
          
          <Card className="glass-card border-white/5 p-6 space-y-4">
             <div className="flex items-center gap-3">
               <Package className="h-8 w-8 text-primary opacity-20" />
               <div>
                 <p className="text-[10px] font-black uppercase text-muted-foreground">إجمالي الطلبات</p>
                 <p className="text-2xl font-black">{orders?.length || 0}</p>
               </div>
             </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
