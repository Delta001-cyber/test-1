"use client";

import { useMemo, useState } from 'react';
import { 
  Users, 
  ShieldCheck, 
  CreditCard, 
  Clock, 
  CheckCircle2, 
  XCircle,
  Loader2,
  Package,
  ArrowLeft,
  Search,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useFirestore, useCollection } from '@/firebase';
import { collection, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function MasterAdminPage() {
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');
  const [processingId, setProcessingId] = useState<string | null>(null);

  const usersQuery = useMemo(() => query(collection(db, 'users'), orderBy('createdAt', 'desc')), [db]);
  const { data: users, loading } = useCollection(usersQuery);

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    return users.filter(u => 
      u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.uid?.includes(searchTerm)
    );
  }, [users, searchTerm]);

  async function handleActivatePro(userId: string) {
    setProcessingId(userId);
    const userRef = doc(db, 'users', userId);
    try {
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + 30); // 30 days
      
      await updateDoc(userRef, {
        isPro: true,
        subscriptionStatus: 'active',
        subscriptionExpiresAt: expiryDate.toISOString(),
        updatedAt: new Date().toISOString()
      });
      toast({ title: "تم التفعيل", description: "تم منح العضوية المميزة للتاجر." });
    } catch (e) {
      toast({ variant: "destructive", title: "خطأ", description: "فشل تفعيل الحساب." });
    } finally {
      setProcessingId(null);
    }
  }

  async function handleReject(userId: string) {
    setProcessingId(userId);
    const userRef = doc(db, 'users', userId);
    try {
      await updateDoc(userRef, {
        subscriptionStatus: 'inactive',
        updatedAt: new Date().toISOString()
      });
      toast({ title: "تم الرفض", description: "تم تغيير حالة الاشتراك إلى غير نشط." });
    } catch (e) {
      toast({ variant: "destructive", title: "خطأ", description: "فشل تحديث الحالة." });
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-12 font-['Tajawal']" dir="rtl">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-black flex items-center gap-3">
            <ShieldCheck className="h-10 w-10 text-primary" /> لوحة التحكم الخفية
          </h1>
          <p className="text-muted-foreground mt-2 font-medium">إدارة المنصة، تفعيل الاشتراكات، ومراقبة التجار.</p>
        </div>
        <Link href="/dashboard">
          <Button variant="outline" className="rounded-xl gap-2 border-white/10 h-12">
            <ArrowLeft className="h-4 w-4 rotate-180" /> العودة للوحة التاجر
          </Button>
        </Link>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-white/5 border-white/5 rounded-3xl">
          <CardContent className="p-8">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">إجمالي التجار</p>
                <h3 className="text-3xl font-black">{users?.length || 0}</h3>
              </div>
              <Users className="h-8 w-8 text-primary opacity-20" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/5 rounded-3xl">
          <CardContent className="p-8">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">طلبات معلقة</p>
                <h3 className="text-3xl font-black text-amber-500">
                  {users?.filter(u => u.subscriptionStatus === 'pending').length || 0}
                </h3>
              </div>
              <Clock className="h-8 w-8 text-amber-500 opacity-20" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/5 border-white/5 rounded-3xl">
          <CardContent className="p-8">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1">باقات برو نشطة</p>
                <h3 className="text-3xl font-black text-emerald-400">
                  {users?.filter(u => u.isPro === true).length || 0}
                </h3>
              </div>
              <CreditCard className="h-8 w-8 text-emerald-400 opacity-20" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white/5 border-white/5 rounded-[2.5rem] overflow-hidden">
        <CardHeader className="p-8 border-b border-white/5">
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div>
              <CardTitle className="text-xl font-black">سجل التجار والمدفوعات</CardTitle>
              <CardDescription>راجع إيصالات BaridiMob وقم بتفعيل الحسابات يدوياً.</CardDescription>
            </div>
            <div className="relative group max-w-sm w-full">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-white transition-colors" />
              <Input 
                placeholder="بحث بالاسم أو المعرف..." 
                className="pr-12 h-12 bg-white/5 border-white/10 rounded-2xl"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead>
                <tr className="bg-white/[0.02] text-[10px] font-black uppercase tracking-widest text-muted-foreground border-b border-white/5">
                  <th className="px-8 py-5">التاجر</th>
                  <th className="px-8 py-5">الخطة المطلوبة</th>
                  <th className="px-8 py-5">حالة الدفع</th>
                  <th className="px-8 py-5">المعرف</th>
                  <th className="px-8 py-5">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="p-20 text-center">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                    </td>
                  </tr>
                ) : filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-white/[0.01] transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-white/5 flex items-center justify-center font-black">
                          {user.displayName?.[0] || 'U'}
                        </div>
                        <div>
                          <p className="font-bold">{user.displayName || 'تاجر بدون اسم'}</p>
                          <p className="text-[10px] text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <Badge variant="outline" className="rounded-xl border-white/10">
                        {user.subscriptionType || 'غير محدد'}
                      </Badge>
                    </td>
                    <td className="px-8 py-6">
                      {user.subscriptionStatus === 'pending' ? (
                        <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 gap-1 font-black px-3">
                          <Clock className="h-3 w-3" /> معلق للمراجعة
                        </Badge>
                      ) : user.isPro ? (
                        <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 gap-1 font-black px-3">
                          <CheckCircle2 className="h-3 w-3" /> برو نشط
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="opacity-40">غير مشترك</Badge>
                      )}
                    </td>
                    <td className="px-8 py-6">
                      <code className="text-[10px] bg-white/5 px-2 py-1 rounded font-mono text-white/40">{user.id}</code>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-lg h-9 px-4 gap-2"
                          onClick={() => handleActivatePro(user.id)}
                          disabled={processingId === user.id}
                        >
                          {processingId === user.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                          تفعيل برو
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="text-rose-500 hover:bg-rose-500/5 h-9 w-9 p-0"
                          onClick={() => handleReject(user.id)}
                          disabled={processingId === user.id}
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
