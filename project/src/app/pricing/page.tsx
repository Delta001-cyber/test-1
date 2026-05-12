
import Link from 'next/link';
import { Check, Package, Zap, ShieldCheck, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function PricingPage() {
  const plans = [
    {
      name: "شهري",
      price: "500 دج",
      period: "شهر",
      description: "مثالي للبداية وإدارة التوصيل المحلي.",
      features: ["حتى 100 طلب/شهر", "أتمتة الولايات الـ 58", "إحصائيات المبيعات", "تتبع الطلبات"],
      buttonText: "ابدأ الآن",
      isPopular: false
    },
    {
      name: "6 أشهر",
      price: "2500 دج",
      period: "6 أشهر",
      description: "وفر أكثر مع اشتراك نصف سنوي.",
      features: ["طلبات غير محدودة", "تحليلات الأرباح", "إدارة المخزون", "دعم فني سريع"],
      buttonText: "وفر 500 دج",
      isPopular: false
    },
    {
      name: "سنوي",
      price: "4500 دج",
      period: "سنة",
      description: "الخيار الأفضل للنمو المستمر.",
      features: ["كل مميزات البرو", "دعم ذو أولوية", "دخول الفريق", "إحصائيات متقدمة", "تخصيص الهوية"],
      buttonText: "أفضل قيمة",
      isPopular: true
    }
  ];

  return (
    <div className="min-h-screen bg-background py-20 px-4 font-['Tajawal']" dir="rtl">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center space-y-4 mb-16">
          <Link href="/" className="inline-flex items-center gap-2 mb-6 hover:opacity-80 transition-opacity">
            <Package className="h-10 w-10 text-primary" />
            <span className="text-3xl font-black tracking-tighter">GerantDZ</span>
          </Link>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">باقات GerantDZ برو</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto font-medium">
            نظام دفع يدوي بسيط عبر BaridiMob مصمم خصيصاً للتجار في الجزائر.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div 
              key={plan.name} 
              className={cn(
                "relative flex flex-col p-8 rounded-[2.5rem] border transition-all duration-300 group",
                plan.isPopular 
                  ? "bg-primary/5 border-primary shadow-2xl shadow-primary/10 scale-105 z-10" 
                  : "bg-card/50 border-white/5 hover:border-white/10"
              )}
            >
              {plan.isPopular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground px-6 py-2 rounded-full shadow-lg font-black text-[10px] uppercase">
                    أفضل قيمة - وفر 1500 دج
                  </Badge>
                </div>
              )}

              <div className="mb-8">
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-4">
                  <span className="text-4xl font-black tracking-tighter">{plan.price}</span>
                  <span className="text-muted-foreground text-xs font-bold">/{plan.period}</span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                  {plan.description}
                </p>
              </div>

              <div className="space-y-4 flex-1 mb-8">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-3">
                    <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Check className="h-3 w-3 text-primary" />
                    </div>
                    <span className="text-sm font-bold">{feature}</span>
                  </div>
                ))}
              </div>

              <Link href={`/checkout?plan=${plan.name}`}>
                <Button 
                  className={cn(
                    "w-full h-14 text-sm font-black uppercase tracking-widest rounded-2xl transition-all",
                    plan.isPopular ? "bg-primary hover:bg-primary/90" : "bg-white/5 hover:bg-white/10 text-foreground"
                  )}
                  variant={plan.isPopular ? "default" : "outline"}
                >
                  {plan.buttonText}
                </Button>
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-2 gap-12 bg-white/5 p-12 rounded-[3rem] border border-white/5">
          <div className="space-y-6">
            <h2 className="text-3xl font-black">الدفع محلي وآمن</h2>
            <div className="space-y-6">
              <div className="flex gap-4">
                <Zap className="h-6 w-6 text-primary shrink-0" />
                <div>
                  <h4 className="font-bold">تفعيل يدوي سريع</h4>
                  <p className="text-sm text-muted-foreground font-medium">نعتمد على نظام مراجعة الإيصالات لضمان خصوصيتك وتسهيل الدفع عبر CCP أو BaridiMob.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <ShieldCheck className="h-6 w-6 text-accent shrink-0" />
                <div>
                  <h4 className="font-bold">بدون عمولات خفية</h4>
                  <p className="text-sm text-muted-foreground font-medium">أنت تدفع سعر الاشتراك فقط، لا نقتطع أي نسبة من مبيعاتك الخاصة.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-col justify-center gap-6 text-left">
            <Heart className="h-12 w-12 text-rose-500 mb-2 ml-auto" />
            <p className="text-lg text-muted-foreground italic font-medium leading-relaxed text-right">
              "نحن ندرك صعوبات الدفع الإلكتروني في الجزائر، لذا وفرنا لكم أبسط طريقة للاشتراك والبدء في تنظيم تجارتكم اليوم."
            </p>
            <div className="flex items-center gap-4 justify-end">
              <div className="text-right">
                <p className="font-bold">فريق دعم GerantDZ</p>
                <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">دائماً في خدمتكم</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
