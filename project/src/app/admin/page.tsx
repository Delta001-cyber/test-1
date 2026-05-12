
"use client";

import { useMemo } from 'react';
import { 
  Users, 
  ShoppingCart, 
  DollarSign, 
  TrendingUp, 
  ArrowUpRight, 
  Package,
  Activity,
  Globe
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar
} from 'recharts';
import { useFirestore, useCollection } from '@/firebase';
import { collection, collectionGroup, query, orderBy, limit } from 'firebase/firestore';

const GROWTH_DATA = [
  { week: 'Week 1', users: 12, revenue: 5000 },
  { week: 'Week 2', users: 25, revenue: 12000 },
  { week: 'Week 3', users: 48, revenue: 24000 },
  { week: 'Week 4', users: 82, revenue: 45000 },
  { week: 'Week 5', users: 110, revenue: 68000 },
  { week: 'Week 6', users: 145, revenue: 95000 },
];

export default function AdminDashboardPage() {
  const db = useFirestore();

  const usersQuery = useMemo(() => query(collection(db, 'users'), limit(500)), [db]);
  const ordersGroupQuery = useMemo(() => query(collectionGroup(db, 'orders'), limit(1000)), [db]);

  const { data: users, loading: usersLoading } = useCollection(usersQuery);
  const { data: allOrders, loading: ordersLoading } = useCollection(ordersGroupQuery);

  const stats = useMemo(() => {
    return {
      totalMerchants: users?.length || 0,
      totalOrders: allOrders?.length || 0,
      estimatedRevenue: allOrders?.reduce((acc, o) => acc + (o.totalAmount || 0), 0) || 0,
      activeSubscriptions: users?.filter(u => u.subscriptionStatus === 'active').length || 0,
    };
  }, [users, allOrders]);

  return (
    <div className="space-y-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black tracking-tight">System Overview</h1>
        <p className="text-muted-foreground">Aggregated platform performance and merchant metrics.</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Merchants', value: stats.totalMerchants, icon: Users, color: 'text-blue-500' },
          { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingCart, color: 'text-primary' },
          { label: 'Platform Volume', value: `${stats.estimatedRevenue.toLocaleString()} DZD`, icon: DollarSign, color: 'text-emerald-500' },
          { label: 'Active Subs', value: stats.activeSubscriptions, icon: Activity, color: 'text-amber-500' },
        ].map((stat, i) => (
          <Card key={i} className="bg-black/40 border-white/5 rounded-3xl overflow-hidden group hover:border-white/20 transition-all">
            <CardContent className="p-8">
              <div className="flex justify-between items-start mb-4">
                <div className={cn("p-3 rounded-2xl bg-white/5", stat.color)}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-white/20 group-hover:text-white transition-colors" />
              </div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground mb-1">{stat.label}</p>
              <h3 className="text-2xl font-black">{stat.value}</h3>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Growth Chart */}
        <Card className="lg:col-span-2 bg-black/40 border-white/5 rounded-[2.5rem]">
          <CardHeader className="p-8 border-b border-white/5">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-primary" /> Merchant Growth Rate
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={GROWTH_DATA}>
                <defs>
                  <linearGradient id="adminGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10, fontWeight: 900 }} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#000', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }}
                  itemStyle={{ fontWeight: 900 }}
                />
                <Area type="monotone" dataKey="users" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#adminGrad)" strokeWidth={4} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Global Activity */}
        <Card className="bg-black/40 border-white/5 rounded-[2.5rem]">
          <CardHeader className="p-8 border-b border-white/5">
            <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-3">
              <Globe className="h-5 w-5 text-emerald-400" /> Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-white/5">
              {(users?.slice(0, 6) || []).map((user, i) => (
                <div key={i} className="px-8 py-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-white/5 flex items-center justify-center font-black text-[10px]">
                      {user.displayName?.[0] || 'U'}
                    </div>
                    <div>
                      <p className="text-xs font-bold">{user.displayName || 'Merchant'}</p>
                      <p className="text-[10px] text-muted-foreground">{user.subscriptionType || 'Free Trial'}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-primary uppercase">New Join</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
