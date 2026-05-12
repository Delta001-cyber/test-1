
"use client";

import { useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  CreditCard, 
  ShieldCheck, 
  ArrowLeft,
  FileText,
  MessageCircle,
  Copy,
  Check,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { useUser, useFirestore } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';

export default function CheckoutPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const plan = searchParams.get('plan') || 'Monthly';
  const [isLoading, setIsLoading] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const { user } = useUser();
  const db = useFirestore();

  const ripHolder = "MEZIANE MOHAMED";
  const ripNumber = "00799999000123456789";

  const copyToClipboard = () => {
    navigator.clipboard.writeText(ripNumber);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    toast({ title: "تم النسخ", description: "تم نسخ رقم الـ RIP إلى الحافظة." });
  };

  const handleBaridiMobSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;
    
    setIsLoading(true);
    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        subscriptionStatus: 'pending',
        subscriptionType: plan,
        updatedAt: new Date().toISOString()
      });

      const supportNumber = "213550000000";
      const message = `مرحباً دعم GerantDZ، لقد قمت للتو بالدفع مقابل خطة [${plan}]. معرف التاجر الخاص بي هو: ${user.uid}. مرفق لقطة شاشة للإيصال.`;
      const waUrl = `https://wa.me/${supportNumber}?text=${encodeURIComponent(message)}`;
      
      toast({ title: "تم إرسال الطلب", description: "سيتم مراجعة إيصالك وتفعيل حسابك قريباً." });
      
      window.open(waUrl, '_blank');
      router.push('/dashboard');
    } catch (e) {
      toast({ variant: "destructive", title: "خطأ", description: "حدث خطأ أثناء إرسال طلبك." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-12 px-4 font-['Tajawal'] text-right" dir="rtl">
      <div className="max-w-2xl mx-auto space-y-8">
        <Button variant="ghost" className="gap-2" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 rotate-180" /> العودة للأسعار
        </Button>

        <div className="text-center space-y-2">
          <h1 className="text-3xl font-black">الدفع عبر BaridiMob</h1>
          <p className="text-muted-foreground">أكمل اشتراكك في خطة {plan} عبر التحويل البريدي اليدوي.</p>
        </div>

        <Card className="glass-card border-white/5 overflow-hidden rounded-3xl">
          <CardHeader className="bg-primary/5 border-b border-white/5">
            <CardTitle className="text-lg font-black">تفاصيل الحساب البريدي (RIP)</CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-8">
            <div className="bg-white/5 p-6 rounded-2xl border border-white/5 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <Label className="text-muted-foreground text-xs uppercase font-black">رقم الـ RIP</Label>
                  <p className="text-xl md:text-2xl font-mono font-bold tracking-widest text-primary mt-1">{ripNumber}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={copyToClipboard} className="h-10 w-10 rounded-xl hover:bg-white/10">
                  {isCopied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
              <div>
                <Label className="text-muted-foreground text-xs uppercase font-black">صاحب الحساب</Label>
                <p className="font-bold text-lg">{ripHolder}</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex gap-4 items-start">
              <Info className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
              <div className="space-y-3">
                <h3 className="font-black text-sm uppercase text-blue-400">كيف يتم التفعيل؟</h3>
                <ol className="list-decimal list-inside space-y-2 text-sm font-medium pr-4 leading-relaxed">
                  <li>قم بتحويل مبلغ الاشتراك عبر تطبيق <span className="text-primary font-bold">BaridiMob</span> أو مكتب البريد.</li>
                  <li>قم بالتقاط لقطة شاشة (Screenshot) لوصل العملية الناجحة.</li>
                  <li>اضغط على الزر أدناه لإرسال الإيصال عبر <span className="text-emerald-500 font-bold">واتساب</span> لتفعيل حسابك يدوياً من طرف الإدارة.</li>
                </ol>
              </div>
            </div>

            <form onSubmit={handleBaridiMobSubmit} className="pt-4">
              <Button className="w-full h-16 text-lg font-black rounded-2xl shadow-xl shadow-primary/20 gap-3" disabled={isLoading}>
                {isLoading ? "جاري المعالجة..." : "تأكيد وإرسال الإيصال عبر واتساب"} <MessageCircle className="h-6 w-6" />
              </Button>
              <p className="text-center text-[10px] text-muted-foreground mt-4 font-bold uppercase tracking-widest flex items-center justify-center gap-2">
                <ShieldCheck className="h-3 w-3" /> التفعيل يتم عادةً خلال أقل من ساعتين
              </p>
            </form>
          </CardContent>
        </Card>

        <div className="flex items-center justify-center gap-2 text-muted-foreground text-xs font-black uppercase tracking-widest">
          <FileText className="h-4 w-4" />
          <span>المعرف البريدي للفوترة: {user?.email}</span>
        </div>
      </div>
    </div>
  );
}
