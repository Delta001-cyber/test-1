
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Package, ShieldCheck, Zap, ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Navigation */}
      <header className="px-4 lg:px-6 h-16 flex items-center border-b border-white/5 backdrop-blur-sm sticky top-0 z-50">
        <Link className="flex items-center justify-center gap-2" href="/">
          <div className="bg-primary p-1.5 rounded-lg">
            <Package className="h-6 w-6 text-primary-foreground" />
          </div>
          <span className="font-bold text-xl tracking-tight">GerantDZ</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link className="text-sm font-medium hover:text-primary transition-colors" href="/pricing">
            الأسعار
          </Link>
          <Link className="text-sm font-medium hover:text-primary transition-colors" href="/dashboard">
            لوحة التحكم
          </Link>
          <Link className="text-sm font-medium bg-primary/10 text-primary px-4 py-1.5 rounded-full hover:bg-primary/20 transition-all" href="/login">
            تسجيل الدخول
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 px-4 relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_50%_-20%,hsl(var(--primary)/0.15),transparent_70%)]" />
          <div className="container mx-auto relative z-10 text-center space-y-8">
            <div className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary ring-1 ring-inset ring-primary/20 mb-4 animate-fade-in">
              المنصة رقم #1 لإدارة التجارة الإلكترونية في الجزائر
            </div>
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none max-w-4xl mx-auto">
              قم بإدارة طلباتك بكل <span className="text-primary italic">دقة</span> واحترافية.
            </h1>
            <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              GerantDZ يبسط اللوجستيات لمتجرك عبر الـ 58 ولاية. أتمتة مدمجة، إحصائيات دقيقة، ودعم للدفع المحلي.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/dashboard">
                <Button size="lg" className="h-14 px-10 text-lg gap-2 group rounded-2xl">
                  ابدأ الفترة التجريبية (7 أيام) <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button variant="outline" size="lg" className="h-14 px-10 text-lg border-white/10 hover:bg-white/5 rounded-2xl">
                  عرض الخطط
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="w-full py-20 bg-card/30 border-y border-white/5">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="flex flex-col items-center text-center p-8 space-y-4 rounded-3xl bg-card border border-white/5 hover:border-primary/50 transition-colors">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <Zap className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold">إعداد سريع</h3>
                <p className="text-muted-foreground text-sm">حساب تلقائي لتكاليف الشحن لكل ولاية. وفر ساعات من العمل اليدوي يومياً.</p>
              </div>
              <div className="flex flex-col items-center text-center p-8 space-y-4 rounded-3xl bg-card border border-white/5 hover:border-primary/50 transition-colors">
                <div className="p-3 bg-accent/10 rounded-xl">
                  <ShieldCheck className="h-8 w-8 text-accent" />
                </div>
                <h3 className="text-xl font-bold">تتبع آمن</h3>
                <p className="text-muted-foreground text-sm">إدارة حالات الطلب من "قيد الانتظار" إلى "تم التوصيل" مع وضوح تام للعميل.</p>
              </div>
              <div className="flex flex-col items-center text-center p-8 space-y-4 rounded-3xl bg-card border border-white/5 hover:border-primary/50 transition-colors">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <Package className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold">دفع محلي</h3>
                <p className="text-muted-foreground text-sm">تكامل مع BaridiMob لرفع فواتير الدفع وأتمتة Edahabia/CIB عبر Chargily.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-12 border-t border-white/5 bg-background">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            <span className="font-bold">GerantDZ</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2024 GerantDZ. جميع الحقوق محفوظة.</p>
          <div className="flex gap-6">
            <Link href="#" className="text-sm text-muted-foreground hover:text-primary">الخصوصية</Link>
            <Link href="#" className="text-sm text-muted-foreground hover:text-primary">الشروط</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
