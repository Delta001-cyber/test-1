"use client";

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowRight, 
  Package, 
  User, 
  MapPin, 
  Phone, 
  PlusCircle, 
  Trash2,
  Calculator,
  Truck,
  Building2,
  Home,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ALGERIAN_WILAYAS, getShippingCost, type ShippingSettings } from '@/lib/constants';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useUser, useFirestore } from '@/firebase';
import { collection, doc, setDoc, query, where, getDocs, limit } from 'firebase/firestore';

export default function NewOrderPage() {
  const router = useRouter();
  const { user, profile } = useUser();
  const db = useFirestore();
  
  const [wilaya, setWilaya] = useState('');
  const [deliveryType, setDeliveryType] = useState<'home' | 'stop_desk'>('home');
  const [shippingCost, setShippingCost] = useState(0);
  const [items, setItems] = useState([{ name: '', price: '', quantity: '1', cost: '0' }]);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [duplicateAlert, setDuplicateAlert] = useState(false);

  const customShippingSettings = profile?.shippingRates as ShippingSettings | undefined;

  useEffect(() => {
    if (wilaya) {
      setShippingCost(getShippingCost(wilaya, deliveryType, customShippingSettings));
    }
  }, [wilaya, deliveryType, customShippingSettings]);

  // Duplicate Check
  useEffect(() => {
    const checkDuplicate = async () => {
      if (!db || !user || phone.length < 10) return;
      const today = new Date();
      today.setHours(0,0,0,0);
      
      const ordersRef = collection(db, 'users', user.uid, 'orders');
      const q = query(
        ordersRef, 
        where('phone', '==', phone),
        where('createdAt', '>=', today.toISOString()),
        limit(1)
      );
      
      const snap = await getDocs(q);
      setDuplicateAlert(!snap.empty);
    };

    const timer = setTimeout(checkDuplicate, 800);
    return () => clearTimeout(timer);
  }, [phone, db, user]);

  const addItem = () => setItems([...items, { name: '', price: '', quantity: '1', cost: '0' }]);
  const removeItem = (index: number) => setItems(items.filter((_, i) => i !== index));
  
  const updateItem = (index: number, field: string, value: string) => {
    const newItems = [...items];
    (newItems[index] as any)[field] = value;
    setItems(newItems);
  };

  const totals = useMemo(() => {
    const subtotal = items.reduce((acc, item) => acc + (parseFloat(item.price) || 0) * (parseInt(item.quantity) || 1), 0);
    const totalCost = items.reduce((acc, item) => acc + (parseFloat(item.cost) || 0) * (parseInt(item.quantity) || 1), 0);
    const total = subtotal + shippingCost;
    const netProfit = subtotal - totalCost; // Profit before shipping deductions usually, or total - cost - shipping
    return { subtotal, totalCost, total, netProfit };
  }, [items, shippingCost]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;

    setIsSubmitting(true);
    try {
      const orderRef = doc(collection(db, 'users', user.uid, 'orders'));
      const orderData = {
        id: orderRef.id,
        customerName,
        phone,
        wilaya,
        address,
        deliveryType,
        status: 'placed',
        items: items.map(item => ({
          name: item.name,
          price: parseFloat(item.price) || 0,
          costAtSale: parseFloat(item.cost) || 0,
          quantity: parseInt(item.quantity) || 1
        })),
        shippingCost,
        totalAmount: totals.total,
        createdAt: new Date().toISOString()
      };

      await setDoc(orderRef, orderData);
      toast({ title: "تم إنشاء الطلب", description: "تمت إضافة الطلب بنجاح إلى النظام." });
      router.push('/dashboard/orders');
    } catch (error) {
      toast({ variant: "destructive", title: "خطأ", description: "تعذر حفظ الطلب." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 font-['Tajawal'] pb-20">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-2xl h-12 w-12 hover:bg-white/5">
          <ArrowRight className="h-6 w-6" />
        </Button>
        <div>
          <h1 className="text-3xl font-black">إنشاء طلب جديد</h1>
          <p className="text-muted-foreground text-sm">أدخل تفاصيل العميل والمنتجات واللوجستيات.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="glass-card border-white/5 overflow-hidden">
            <CardHeader className="bg-white/[0.02] border-b border-white/5">
              <CardTitle className="text-lg flex items-center gap-3">
                <User className="h-5 w-5 text-primary" /> معلومات العميل
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">الاسم الكامل</Label>
                  <Input 
                    placeholder="أحمد بن علي" 
                    className="glass-card h-12 rounded-2xl" 
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">رقم الهاتف</Label>
                  <div className="relative">
                    <Input 
                      placeholder="0550 00 00 00" 
                      className={cn("pr-12 h-12 glass-card rounded-2xl", duplicateAlert && "border-amber-500/50")} 
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required 
                    />
                    {duplicateAlert && (
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500 flex items-center gap-1 text-[10px] font-bold">
                        <AlertTriangle className="h-3 w-3" /> مكرر اليوم
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">الولاية</Label>
                  <Select value={wilaya} onValueChange={setWilaya} required>
                    <SelectTrigger className="glass-card h-12 rounded-2xl">
                      <SelectValue placeholder="اختر الولاية" />
                    </SelectTrigger>
                    <SelectContent className="glass-panel max-h-[300px]">
                      {ALGERIAN_WILAYAS.map((w) => (
                        <SelectItem key={w.code} value={w.nameFr} className="text-right justify-end font-bold">
                          {w.code} - {w.nameAr} ({w.nameFr})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">طريقة التوصيل</Label>
                  <RadioGroup 
                    value={deliveryType} 
                    onValueChange={(v) => setDeliveryType(v as any)}
                    className="flex gap-4"
                  >
                    <div className="flex-1">
                      <Label
                        className={cn(
                          "flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all",
                          deliveryType === 'home' ? "bg-primary/10 border-primary" : "glass-card border-white/5"
                        )}
                        htmlFor="home"
                      >
                        <div className="flex items-center gap-3">
                          <Home className={cn("h-4 w-4", deliveryType === 'home' ? "text-primary" : "text-muted-foreground")} />
                          <span className="text-xs font-bold">للمنزل</span>
                        </div>
                        <RadioGroupItem value="home" id="home" className="sr-only" />
                      </Label>
                    </div>
                    <div className="flex-1">
                      <Label
                        className={cn(
                          "flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all",
                          deliveryType === 'stop_desk' ? "bg-accent/10 border-accent" : "glass-card border-white/5"
                        )}
                        htmlFor="stop_desk"
                      >
                        <div className="flex items-center gap-3">
                          <Building2 className={cn("h-4 w-4", deliveryType === 'stop_desk' ? "text-accent" : "text-muted-foreground")} />
                          <span className="text-xs font-bold">للمكتب</span>
                        </div>
                        <RadioGroupItem value="stop_desk" id="stop_desk" className="sr-only" />
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">العنوان الكامل</Label>
                <Input 
                  placeholder="نهج محمد، عمارة 4، الجزائر..." 
                  className="glass-card h-12 rounded-2xl" 
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required 
                />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-white/5 overflow-hidden">
            <CardHeader className="bg-white/[0.02] border-b border-white/5 flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-3">
                <Package className="h-5 w-5 text-accent" /> المنتجات
              </CardTitle>
              <Button type="button" variant="outline" size="sm" onClick={addItem} className="gap-2 glass-card border-white/10 font-bold rounded-xl h-9 px-4">
                <PlusCircle className="h-4 w-4" /> إضافة منتج
              </Button>
            </CardHeader>
            <CardContent className="pt-8 space-y-6">
              {items.map((item, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-4 space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">اسم المنتج</Label>
                    <Input 
                      placeholder="فأرة لاسلكية..." 
                      className="glass-card h-11 rounded-xl" 
                      value={item.name}
                      onChange={(e) => updateItem(index, 'name', e.target.value)}
                      required 
                    />
                  </div>
                  <div className="md:col-span-3 space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">سعر البيع (دج)</Label>
                    <Input 
                      type="number" 
                      className="glass-card h-11 rounded-xl" 
                      value={item.price}
                      onChange={(e) => updateItem(index, 'price', e.target.value)}
                      required 
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">التكلفة (دج)</Label>
                    <Input 
                      type="number" 
                      className="glass-card h-11 rounded-xl text-rose-500" 
                      value={item.cost}
                      onChange={(e) => updateItem(index, 'cost', e.target.value)}
                      required 
                    />
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground">الكمية</Label>
                    <Input 
                      type="number" 
                      className="glass-card h-11 rounded-xl" 
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                      required 
                    />
                  </div>
                  <div className="md:col-span-1 flex justify-end">
                    {items.length > 1 && (
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className="text-muted-foreground hover:text-rose-500 h-11 w-11 rounded-xl hover:bg-rose-500/5"
                        onClick={() => removeItem(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="glass-card border-white/5 sticky top-24 overflow-hidden">
            <CardHeader className="bg-white/[0.02] border-b border-white/5">
              <CardTitle className="text-lg flex items-center gap-3">
                <Calculator className="h-5 w-5 text-primary" /> ملخص الفاتورة
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-8 space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground font-medium">المجموع الفرعي</span>
                  <span className="font-bold">{totals.subtotal.toLocaleString()} دج</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground font-medium">تكلفة الشحن ({wilaya || 'غير محدد'})</span>
                  <span className="text-blue-400 font-bold">{shippingCost.toLocaleString()} دج</span>
                </div>
                <div className="pt-4 border-t border-white/5 flex justify-between items-center">
                  <span className="font-black text-lg">الإجمالي</span>
                  <span className="font-black text-3xl text-primary">{totals.total.toLocaleString()} دج</span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase text-emerald-400">صافي الربح المتوقع</span>
                  <span className="text-xl font-black text-emerald-400">{(totals.netProfit).toLocaleString()} دج</span>
                </div>
                <p className="text-[10px] text-emerald-400/70 font-medium">قبل احتصام الرسوم اللوجستية.</p>
              </div>

              <Button 
                type="submit" 
                className="w-full h-14 text-lg font-black rounded-2xl shadow-xl shadow-primary/20"
                disabled={isSubmitting}
              >
                {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "تأكيد وحفظ الطلب"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}
