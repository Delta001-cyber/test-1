"use client";

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { 
  PackageSearch, 
  Search, 
  Truck, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Calendar,
  Package,
  Info,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { ORDER_STATUSES } from '@/lib/constants';
import { useFirestore, useCollection } from '@/firebase';
import { collectionGroup, query, where, limit } from 'firebase/firestore';

export default function PublicTrackingPage() {
  const searchParams = useSearchParams();
  const db = useFirestore();
  const [orderId, setOrderId] = useState(searchParams.get('id') || '');
  const [searchTerm, setSearchTerm] = useState(searchParams.get('id') || '');
  
  const orderQuery = useMemo(() => {
    if (!db || !searchTerm) return null;
    return query(
      collectionGroup(db, 'orders'),
      where('id', '==', searchTerm),
      limit(1)
    );
  }, [db, searchTerm]);

  const { data: orders, loading: isLoading } = useCollection(orderQuery);
  const orderData = orders?.[0] || null;

  const handleSearch = () => {
    if (!orderId) return;
    setSearchTerm(orderId);
  };

  const currentStatusIndex = orderData ? ORDER_STATUSES.findIndex(s => s.id === orderData.status) : -1;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 flex flex-col items-center font-['Tajawal']">
      <div className="w-full max-w-3xl space-y-12 py-12">
        <div className="text-center space-y-4">
          <div className="inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-accent/10 border border-accent/20 mb-4">
            <PackageSearch className="h-10 w-10 text-accent" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">تتبع طلبك</h1>
          <p className="text-muted-foreground text-lg">أدخل رقم الطلب لمتابعة حالة الشحنة في الوقت الحقيقي.</p>
        </div>

        <div className="flex gap-2 max-w-xl mx-auto">
          <div className="relative flex-1 group">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-white transition-colors" />
            <input 
              placeholder="مثلاً: ORD-1002" 
              className="w-full pr-12 pl-4 h-16 glass-panel rounded-[1.5rem] border-white/5 focus:border-accent/30 transition-all text-lg outline-none bg-transparent text-right"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <Button 
            className="bg-white text-black hover:bg-white/90 h-16 px-10 rounded-[1.5rem] font-black text-sm uppercase tracking-widest shadow-xl shadow-white/5"
            onClick={handleSearch}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : "تتبع"}
          </Button>
        </div>

        {orderData ? (
          <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-8">
            <Card className="glass-panel rounded-[2.5rem] border-white/5 overflow-hidden">
              <CardHeader className="bg-white/[0.02] p-8 border-b border-white/5 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-xl font-black">{orderData.id}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">تاريخ الطلب: {new Date(orderData.createdAt).toLocaleDateString('ar-DZ')}</p>
                </div>
                <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 px-4 py-2 rounded-full text-xs font-black uppercase">
                  {ORDER_STATUSES[currentStatusIndex]?.label || 'قيد الانتظار'}
                </Badge>
              </CardHeader>
              <CardContent className="p-8 md:p-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                  <div className="flex items-center gap-4 p-6 rounded-3xl bg-white/[0.02] border border-white/5">
                    <div className="h-12 w-12 rounded-2xl bg-accent/10 flex items-center justify-center">
                      <Calendar className="h-6 w-6 text-accent" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">التوصيل المتوقع</p>
                      <p className="font-bold text-lg">خلال 3-5 أيام</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-6 rounded-3xl bg-white/[0.02] border border-white/5">
                    <div className="h-12 w-12 rounded-2xl bg-amber-500/10 flex items-center justify-center">
                      <MapPin className="h-6 w-6 text-amber-500" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">الولاية</p>
                      <p className="font-bold text-lg">{orderData.wilaya}</p>
                    </div>
                  </div>
                </div>

                <div className="relative mt-16 px-4">
                  <div className="absolute top-1/2 left-0 right-0 h-1 bg-white/5 -translate-y-1/2 hidden md:block" />
                  
                  <div className="flex flex-col md:flex-row justify-between relative z-10 gap-12 md:gap-4">
                    {ORDER_STATUSES.slice(0, 6).map((status, index) => {
                      const isCompleted = index <= currentStatusIndex;
                      return (
                        <div key={status.id} className="flex flex-row md:flex-col items-center gap-4 md:gap-6 flex-1 text-center">
                          <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center border-2 transition-all duration-500",
                            isCompleted 
                              ? "bg-accent border-accent shadow-[0_0_20px_rgba(59,130,246,0.3)]" 
                              : "bg-background border-white/10"
                          )}>
                            <Clock className={cn(
                              "h-6 w-6",
                              isCompleted ? "text-white" : "text-muted-foreground/30"
                            )} />
                          </div>
                          <div className="text-right md:text-center">
                            <h4 className={cn(
                              "font-black text-xs uppercase tracking-tight",
                              isCompleted ? "text-white" : "text-muted-foreground/50"
                            )}>{status.label}</h4>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex items-center justify-center gap-4 p-6 rounded-3xl bg-accent/5 border border-accent/10">
              <Info className="h-5 w-5 text-accent" />
              <p className="text-sm text-accent-foreground font-bold">يرجى ملاحظة أن مواعيد التوصيل تقريبية وقد تتغير حسب الظروف اللوجستية.</p>
            </div>
          </div>
        ) : searchTerm && !isLoading ? (
          <div className="py-20 text-center space-y-6">
            <div className="inline-flex h-24 w-24 items-center justify-center rounded-[2.5rem] bg-white/5 border border-white/5 opacity-50">
              <Package className="h-10 w-10 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <p className="text-white font-bold text-xl">الطلب غير موجود</p>
              <p className="text-muted-foreground font-bold">تأكد من كتابة المعرف بشكل صحيح أو تواصل مع البائع</p>
            </div>
          </div>
        ) : null}
      </div>
      
      <footer className="mt-auto py-12 text-center text-muted-foreground/50 text-xs font-bold uppercase tracking-widest">
        Powered by GerantDZ.com - 2024
      </footer>
    </div>
  );
}
