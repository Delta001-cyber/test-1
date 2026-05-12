
"use client";

import { use, useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowRight, 
  Package, 
  MapPin, 
  Truck, 
  Clock, 
  Phone,
  User,
  Printer,
  QrCode,
  Download,
  FileCheck,
  MessageCircle,
  Flag,
  CheckCircle2,
  Receipt,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { ORDER_STATUSES } from '@/lib/constants';
import { toast } from '@/hooks/use-toast';
import { useUser } from '@/firebase';

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { id } = use(params);
  const { profile } = useUser();
  const [isPrinting, setIsPrinting] = useState(false);
  const [printType, setPrintType] = useState<'a4' | 'thermal'>('a4');

  const order = {
    id: id,
    customer: 'أحمد بن علي',
    phone: '0550123456',
    wilaya: 'الجزائر العاصمة',
    address: 'حي 24 فيفري، بلدية بلوزداد، الجزائر',
    status: 'shipped', 
    date: '20 مايو 2024',
    items: [
      { name: 'فأرة لاسلكية لوجيتك', price: 4500, cost: 2800, quantity: 1 },
      { name: 'لوحة مفاتيح ميكانيكية', price: 8900, cost: 5500, quantity: 1 }
    ],
    shipping: 400,
    total: 13800
  };

  const handlePrint = (type: 'a4' | 'thermal') => {
    setPrintType(type);
    setIsPrinting(true);
    toast({ title: "جاري التحضير", description: "جاري تجهيز المستند للطباعة..." });
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 500);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 font-['Tajawal'] px-4 md:px-0">
      {/* PRINT-ONLY LAYOUTS */}
      <div className={cn(
        "hidden print:block fixed inset-0 bg-white text-black z-[9999]",
        printType === 'thermal' ? "w-[80mm] p-2 text-xs" : "w-full p-0"
      )}>
        {printType === 'a4' ? (
          <div className="p-12 min-h-screen border border-[#e5e7eb] bg-white">
            {/* Header: Logo Right, Branding Left */}
            <div className="flex justify-between items-start mb-12">
              <div className="text-right">
                <Avatar className="h-20 w-20 rounded-2xl mb-2">
                  <AvatarImage src={profile?.photoURL} />
                  <AvatarFallback className="bg-black text-white"><Package className="h-10 w-10" /></AvatarFallback>
                </Avatar>
                <p className="text-xs font-bold uppercase tracking-widest opacity-50">{profile?.displayName || 'متجر العميل الخاص'}</p>
              </div>
              <div className="text-left">
                <h1 className="text-4xl font-black uppercase tracking-tighter text-[#1e293b]">GerantDZ</h1>
                <p className="text-sm font-bold opacity-70">نظام إدارة الطلبات</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-10 border-y border-[#e5e7eb] py-8 mb-10">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase text-[#1e293b] opacity-50">تفاصيل الفاتورة:</p>
                <p className="text-xl font-bold">رقم الطلب: {order.id}</p>
                <p className="text-sm">التاريخ: {order.date}</p>
                <p className="text-sm">الحالة: {ORDER_STATUSES.find(s => s.id === order.status)?.label}</p>
              </div>
              <div className="space-y-1 text-left">
                <p className="text-[10px] font-black uppercase text-[#1e293b] opacity-50">الزبون:</p>
                <p className="text-xl font-bold">{order.customer}</p>
                <p className="text-sm">{order.phone}</p>
                <p className="text-sm max-w-[300px] ml-auto">{order.address}</p>
              </div>
            </div>

            <table className="w-full text-right border-collapse mb-10 overflow-hidden rounded-xl border border-[#e5e7eb]">
              <thead>
                <tr className="bg-[#1e293b] text-white">
                  <th className="py-4 px-6 text-sm">المنتج</th>
                  <th className="py-4 px-6 text-sm">الكمية</th>
                  <th className="py-4 px-6 text-sm">سعر الوحدة</th>
                  <th className="py-4 px-6 text-sm">الإجمالي</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb]">
                {order.items.map((item, i) => (
                  <tr key={i} className={cn(i % 2 === 0 ? "bg-white" : "bg-[#f9fafb]")}>
                    <td className="py-4 px-6 font-bold text-sm">{item.name}</td>
                    <td className="py-4 px-6 text-sm">{item.quantity}</td>
                    <td className="py-4 px-6 text-sm">{item.price.toLocaleString()} دج</td>
                    <td className="py-4 px-6 font-bold text-sm">{(item.price * item.quantity).toLocaleString()} دج</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-between items-end">
              <div className="flex flex-col items-center gap-1">
                <div className="h-[100px] w-[100px] border border-[#e5e7eb] p-1 flex items-center justify-center">
                  <QrCode className="h-full w-full" />
                </div>
                <p className="text-[8px] font-black uppercase tracking-tighter text-[#1e293b]">Scan to track</p>
              </div>

              <div className="w-80 space-y-3">
                <div className="flex justify-between text-sm px-2">
                  <span className="opacity-60">المجموع الفرعي:</span>
                  <span className="font-bold">{(order.total - order.shipping).toLocaleString()} دج</span>
                </div>
                <div className="flex justify-between text-sm px-2">
                  <span className="opacity-60">تكلفة الشحن ({order.wilaya}):</span>
                  <span className="font-bold">{order.shipping.toLocaleString()} دج</span>
                </div>
                <div className="flex justify-between items-center p-6 bg-[#dcfce7] rounded-2xl border border-[#bbf7d0]">
                  <span className="font-black text-[#166534] text-lg">الإجمالي للدفع:</span>
                  <span className="font-black text-[#166534] text-3xl">{order.total.toLocaleString()} دج</span>
                </div>
              </div>
            </div>

            <div className="mt-20 pt-10 border-t border-[#e5e7eb] text-center">
              <p className="text-xs font-bold text-[#1e293b] mb-2">سياسة الإرجاع والتبديل</p>
              <p className="text-[10px] max-w-xl mx-auto leading-relaxed opacity-60">
                {profile?.returnPolicy || 'يرجى التأكد من سلامة الطرد قبل الاستلام والدفع. الإرجاع متاح خلال 3 أيام في حال وجود عيب مصنعي واضح.'}
              </p>
              <p className="text-[10px] font-black mt-8 text-[#1e293b] uppercase tracking-widest">شكراً لثقتكم بمتجرنا!</p>
            </div>
          </div>
        ) : (
          /* THERMAL 80MM LAYOUT */
          <div className="flex flex-col items-center text-center space-y-4 font-['Tajawal'] p-2">
            <h1 className="text-xl font-black">{profile?.displayName || 'GerantDZ Store'}</h1>
            <p className="text-[10px] border-b border-black w-full pb-2">وصل تسليم # {order.id}</p>
            
            <div className="w-full text-right space-y-1">
              <p className="font-bold text-sm">الزبون: {order.customer}</p>
              <p className="text-xs">الهاتف: {order.phone}</p>
              <p className="text-xs">الولاية: {order.wilaya}</p>
              <p className="text-[10px] leading-tight opacity-70">{order.address}</p>
            </div>

            <div className="border-y border-dashed border-black w-full py-2 my-2 space-y-1">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between text-[10px]">
                  <span>{item.name} x{item.quantity}</span>
                  <span className="font-bold">{(item.price * item.quantity).toLocaleString()} دج</span>
                </div>
              ))}
              <div className="flex justify-between text-[10px] pt-1 border-t border-dashed border-black/20">
                <span>الشحن ({order.wilaya})</span>
                <span className="font-bold">{order.shipping.toLocaleString()} دج</span>
              </div>
            </div>

            <div className="w-full flex justify-between items-center bg-black text-white px-3 py-2 rounded">
              <span className="font-black text-xs uppercase">المبلغ الإجمالي</span>
              <span className="font-black text-sm">{order.total.toLocaleString()} دج</span>
            </div>

            <div className="flex flex-col items-center gap-1 py-2">
              <div className="h-20 w-20 border border-black flex items-center justify-center p-1">
                <QrCode className="h-full w-full" />
              </div>
              <p className="text-[8px] font-black uppercase">Scan to track</p>
            </div>
            
            <p className="text-[8px] font-bold opacity-50">Powerd by GerantDZ.com</p>
          </div>
        )}
      </div>

      {/* DASHBOARD UI (STAYS THE SAME) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 print:hidden">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-2xl h-12 w-12 hover:bg-white/5">
            <ArrowRight className="h-6 w-6" />
          </Button>
          <div>
            <h1 className="text-2xl md:text-3xl font-black">{order.id}</h1>
            <p className="text-muted-foreground text-sm">بتاريخ {order.date}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button 
            className="bg-primary text-primary-foreground rounded-2xl h-12 px-6 font-black gap-2 shadow-xl shadow-primary/10"
            onClick={() => handlePrint('a4')}
          >
            <Printer className="h-5 w-5" /> طباعة الفاتورة A4
          </Button>
          <Button 
            variant="outline" 
            className="glass-card border-white/10 rounded-2xl h-12 px-6 font-bold gap-2 text-xs"
            onClick={() => handlePrint('thermal')}
          >
            <Receipt className="h-5 w-5" /> وصل حراري 80mm
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 print:hidden">
        <div className="lg:col-span-2 space-y-8">
          <Card className="glass-panel rounded-[2rem] border-white/5 overflow-hidden">
            <CardHeader className="bg-white/[0.02] border-b border-white/5 p-8">
              <CardTitle className="text-lg font-black flex items-center gap-3">
                <FileCheck className="h-5 w-5 text-emerald-400" /> تحليل الربحية
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">إجمالي المبيع</p>
                  <p className="text-xl font-black">{order.total.toLocaleString()} دج</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">تكلفة المنتجات</p>
                  <p className="text-xl font-black text-rose-500">{order.items.reduce((acc, i) => acc + (i.cost * i.quantity), 0).toLocaleString()} دج</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">تكلفة الشحن</p>
                  <p className="text-xl font-black text-blue-400">{order.shipping.toLocaleString()} دج</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">صافي الربح</p>
                  <p className="text-xl font-black text-emerald-400">{(order.total - order.shipping - order.items.reduce((acc, i) => acc + (i.cost * i.quantity), 0)).toLocaleString()} دج</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-panel rounded-[2rem] border-white/5">
            <CardContent className="p-8 space-y-8">
              <div className="relative">
                <div className="absolute top-6 left-6 right-6 h-0.5 bg-white/5" />
                <div className="flex justify-between relative z-10">
                  {ORDER_STATUSES.map((status, i) => {
                    const isCompleted = i <= ORDER_STATUSES.findIndex(s => s.id === order.status);
                    const isCurrent = status.id === order.status;
                    return (
                      <div key={status.id} className="flex flex-col items-center gap-3 flex-1 text-center">
                        <div className={cn(
                          "h-12 w-12 rounded-2xl flex items-center justify-center border-2 transition-all",
                          isCompleted ? "bg-primary border-primary text-black" : "bg-background border-white/10 text-muted-foreground/30"
                        )}>
                          {isCompleted ? <CheckCircle2 className="h-6 w-6" /> : <Clock className="h-6 w-6" />}
                        </div>
                        <span className={cn(
                          "text-[10px] font-black uppercase tracking-tight",
                          isCompleted ? "text-white" : "text-muted-foreground/50"
                        )}>{status.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-black text-sm uppercase tracking-widest">محتويات الطلب</h3>
                <div className="divide-y divide-white/5 border border-white/5 rounded-2xl overflow-hidden">
                  {order.items.map((item, i) => (
                    <div key={i} className="p-4 flex justify-between items-center bg-white/[0.01]">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center">
                          <Package className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-bold text-sm">{item.name}</p>
                          <p className="text-xs text-muted-foreground">الكمية: {item.quantity}</p>
                        </div>
                      </div>
                      <p className="font-black text-sm">{item.price.toLocaleString()} دج</p>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="glass-panel rounded-[2rem] border-white/5">
            <CardHeader>
              <CardTitle className="text-sm font-black uppercase tracking-widest">معلومات التوصيل</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center">
                    <User className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-muted-foreground uppercase">اسم العميل</p>
                    <p className="font-bold">{order.customer}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Phone className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-muted-foreground uppercase">رقم الهاتف</p>
                    <p className="font-bold" dir="ltr">{order.phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                    <MapPin className="h-5 w-5 text-amber-500" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-muted-foreground uppercase">العنوان والولاية</p>
                    <p className="font-bold">{order.wilaya}</p>
                    <p className="text-xs text-muted-foreground">{order.address}</p>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/5 flex flex-col gap-2">
                <Button className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white gap-2 font-bold h-12">
                  <MessageCircle className="h-5 w-5" /> مراسلة واتساب
                </Button>
                <Button variant="outline" className="w-full rounded-xl border-white/10 h-12 font-bold gap-2">
                  <Flag className="h-4 w-4" /> تحديث حالة الطلب
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
