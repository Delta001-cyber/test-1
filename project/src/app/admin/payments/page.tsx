
"use client";

import { useMemo, useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  ExternalLink, 
  FileText, 
  Clock,
  Eye,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Calendar,
  CreditCard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useFirestore, useCollection } from '@/firebase';
import { collection, doc, updateDoc, query, where } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function AdminPaymentsPage() {
  const db = useFirestore();
  const [processingId, setProcessingId] = useState<string | null>(null);

  const pendingQuery = useMemo(() => query(
    collection(db, 'users'), 
    where('subscriptionStatus', '==', 'pending')
  ), [db]);

  const { data: pendingUsers, loading } = useCollection(pendingQuery);

  async function handleAction(userId: string, action: 'approve' | 'reject') {
    if (!db) return;
    setProcessingId(userId);
    const userRef = doc(db, 'users', userId);
    
    try {
      if (action === 'approve') {
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 30); // 30 days expiry
        
        await updateDoc(userRef, {
          subscriptionStatus: 'active',
          subscriptionExpiresAt: expiryDate.toISOString(),
          isPro: true,
          updatedAt: new Date().toISOString()
        });
        toast({ title: "تم التفعيل", description: "تم تنشيط اشتراك التاجر بنجاح." });
      } else {
        await updateDoc(userRef, {
          subscriptionStatus: 'inactive',
          updatedAt: new Date().toISOString()
        });
        toast({ variant: "destructive", title: "تم الرفض", description: "تم رفض الطلب وإبلاغ التاجر." });
      }
    } catch (e) {
      toast({ variant: "destructive", title: "خطأ", description: "فشل في معالجة الطلب." });
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div className="space-y-10 font-['Tajawal'] text-right" dir="rtl">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black">طلبات التفعيل اليدوية</h1>
        <p className="text-muted-foreground">راجع طلبات BaridiMob وقم بتنشيط حسابات التجار.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="py-20 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          </div>
        ) : pendingUsers.length === 0 ? (
          <Card className="bg-black/40 border-white/5 rounded-3xl p-12 text-center">
            <CheckCircle2 className="h-16 w-16 mx-auto opacity-10 mb-6 text-emerald-500" />
            <p className="text-muted-foreground font-bold text-xl">لا توجد طلبات دفع معلقة حالياً.</p>
          </Card>
        ) : pendingUsers.map((user) => (
          <Card key={user.id} className="bg-black/40 border-white/5 rounded-[2rem] overflow-hidden group hover:border-white/10 transition-all">
            <CardContent className="p-0">
              <div className="flex flex-col md:flex-row-reverse">
                <div className="flex-1 p-8 space-y-4">
                  <div className="flex justify-between items-start flex-row-reverse">
                    <div className="text-right">
                      <h3 className="text-xl font-black">{user.displayName || 'تاجر جديد'}</h3>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                      <p className="text-[10px] font-mono text-white/30 mt-1 uppercase">ID: {user.id}</p>
                    </div>
                    <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 uppercase font-black text-[10px] px-3 py-1 gap-2">
                      <Clock className="h-3 w-3" /> معلق للمراجعة
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-center">
                      <p className="text-[10px] font-black text-muted-foreground uppercase mb-1">الخطة المطلوبة</p>
                      <p className="font-bold text-lg text-primary">{user.subscriptionType || 'شهري'}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-center">
                      <p className="text-[10px] font-black text-muted-foreground uppercase mb-1">تاريخ الطلب</p>
                      <p className="font-bold text-lg">حديث</p>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-6">
                    <Button 
                      className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl h-12 gap-2"
                      onClick={() => handleAction(user.id, 'approve')}
                      disabled={processingId === user.id}
                    >
                      {processingId === user.id ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShieldCheck className="h-5 w-5" />}
                      تفعيل الحساب (Pro)
                    </Button>
                    <Button 
                      variant="outline" 
                      className="border-rose-500/20 text-rose-500 hover:bg-rose-500/5 font-bold rounded-xl h-12"
                      onClick={() => handleAction(user.id, 'reject')}
                      disabled={processingId === user.id}
                    >
                      رفض الطلب
                    </Button>
                  </div>
                </div>

                <div className="w-full md:w-80 bg-white/5 border-r border-white/5 p-8 flex flex-col items-center justify-center text-center gap-4">
                  <div className="h-24 w-24 rounded-3xl bg-primary/10 flex items-center justify-center border border-primary/20">
                    <CreditCard className="h-10 w-10 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold">BaridiMob Receipt</p>
                    <p className="text-xs text-muted-foreground">بانتظار التأكد من الوصل</p>
                  </div>
                  <Button variant="outline" className="w-full gap-2 rounded-xl border-white/10 h-11" disabled>
                    <Eye className="h-4 w-4" /> عرض الإيصال قريباً
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
