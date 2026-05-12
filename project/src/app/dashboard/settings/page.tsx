"use client";

import { useState, useCallback, useEffect } from 'react';
import { 
  Store, 
  Truck, 
  ShieldCheck, 
  Save, 
  User,
  Upload,
  Loader2,
  Trash2,
  Mail,
  Smartphone,
  Fingerprint,
  Building2,
  Home
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ALGERIAN_WILAYAS, DEFAULT_SHIPPING_SETTINGS, type ShippingSettings } from '@/lib/constants';
import { useUser, useFirestore, useAuth } from '@/firebase';
import { doc, updateDoc, writeBatch, collection, getDocs } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, getStorage } from 'firebase/storage';
import { deleteUser } from 'firebase/auth';
import { toast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const { user, profile } = useUser();
  const firestore = useFirestore();
  const auth = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [shippingSearch, setShippingSearch] = useState('');
  
  // Form States
  const [storeName, setStoreName] = useState('');
  const [supportPhone, setSupportPhone] = useState('');
  const [shippingSettings, setShippingSettings] = useState<ShippingSettings>(DEFAULT_SHIPPING_SETTINGS);
  const [storePolicy, setStorePolicy] = useState('');

  // Bulk Edit States
  const [bulkHome, setBulkHome] = useState('');
  const [bulkDesk, setBulkDesk] = useState('');

  useEffect(() => {
    if (profile) {
      setStoreName(profile.displayName || '');
      setSupportPhone(profile.phone || '');
      setStorePolicy(profile.returnPolicy || '');
      if (profile.shippingRates) {
        setShippingSettings(profile.shippingRates);
      }
    }
  }, [profile]);

  const triggerAutoSave = useCallback(async (updates: any) => {
    if (!user || !firestore) return;
    setIsSaving(true);
    try {
      const userDocRef = doc(firestore, 'users', user.uid);
      await updateDoc(userDocRef, updates);
      toast({ title: "تم الحفظ", description: "تم تحديث الإعدادات بنجاح." });
    } catch (error) {
      console.error("Auto-save error:", error);
      toast({ variant: "destructive", title: "خطأ", description: "فشل في حفظ الإعدادات." });
    } finally {
      setIsSaving(false);
    }
  }, [user, firestore]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    
    setIsSaving(true);
    try {
      const storage = getStorage();
      const logoRef = ref(storage, `store_logos/${user.uid}`);
      await uploadBytes(logoRef, file);
      const url = await getDownloadURL(logoRef);
      await triggerAutoSave({ photoURL: url });
    } catch (error: any) {
      toast({ variant: "destructive", title: "خطأ", description: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  const applyBulkShipping = () => {
    const h = parseInt(bulkHome);
    const d = parseInt(bulkDesk);
    if (isNaN(h) || isNaN(d)) {
      toast({ variant: "destructive", title: "خطأ", description: "يرجى إدخال مبالغ صحيحة للتحديث الجماعي." });
      return;
    }

    const newSettings = { ...shippingSettings };
    ALGERIAN_WILAYAS.forEach(w => {
      newSettings[w.nameFr] = { home: h, desk: d };
    });
    setShippingSettings(newSettings);
    toast({ title: "تحديث جماعي", description: "تم تطبيق الأسعار الجديدة على جميع الولايات. اضغط حفظ للتأكيد." });
  };

  const handleRateChange = (wilayaName: string, type: 'home' | 'desk', value: string) => {
    const val = parseInt(value) || 0;
    setShippingSettings(prev => ({
      ...prev,
      [wilayaName]: {
        ...prev[wilayaName],
        [type]: val
      }
    }));
  };

  const filteredWilayas = ALGERIAN_WILAYAS.filter(w => {
    const search = shippingSearch.toLowerCase();
    const nameFr = (w.nameFr || "").toLowerCase();
    const nameAr = w.nameAr || "";
    return nameFr.includes(search) || nameAr.includes(shippingSearch);
  });

  return (
    <div className="max-w-6xl mx-auto space-y-10 font-['Tajawal'] pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">الإعدادات</h1>
          <p className="text-muted-foreground text-sm">تخصيص كامل لبيئة GerantDZ الخاصة بك.</p>
        </div>
        <div className="flex items-center gap-4">
          <Button 
            onClick={() => triggerAutoSave({ 
              displayName: storeName, 
              phone: supportPhone, 
              returnPolicy: storePolicy,
              shippingRates: shippingSettings
            })} 
            disabled={isSaving} 
            className="bg-white text-black hover:bg-white/90 px-8 h-12 rounded-2xl text-xs font-black uppercase tracking-widest gap-2"
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            حفظ التغييرات
          </Button>
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 mb-8 glass-card h-auto p-1 rounded-2xl">
          <TabsTrigger value="profile" className="rounded-xl py-3 gap-2 data-[state=active]:bg-primary">
            <Store className="h-4 w-4" /> المتجر
          </TabsTrigger>
          <TabsTrigger value="account" className="rounded-xl py-3 gap-2 data-[state=active]:bg-primary">
            <User className="h-4 w-4" /> الحساب
          </TabsTrigger>
          <TabsTrigger value="shipping" className="rounded-xl py-3 gap-2 data-[state=active]:bg-primary">
            <Truck className="h-4 w-4" /> الشحن
          </TabsTrigger>
          <TabsTrigger value="security" className="rounded-xl py-3 gap-2 data-[state=active]:bg-primary">
            <ShieldCheck className="h-4 w-4" /> الأمان
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <Card className="glass-card border-white/5">
            <CardHeader>
              <CardTitle className="text-lg font-black">هوية المتجر</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="relative group">
                  <Avatar className="h-32 w-32 border-4 border-white/5 ring-2 ring-primary/20">
                    <AvatarImage src={profile?.photoURL || "https://picsum.photos/seed/store/200"} />
                    <AvatarFallback className="text-4xl font-black">{storeName?.[0] || 'G'}</AvatarFallback>
                  </Avatar>
                  <label htmlFor="logo-upload" className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-full cursor-pointer">
                    <Upload className="h-8 w-8 text-white" />
                    <input id="logo-upload" type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                  </label>
                </div>
                <div className="flex-1 space-y-4 w-full">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>اسم المتجر</Label>
                      <Input 
                        placeholder="GerantDZ Store" 
                        className="glass-card h-12 rounded-xl" 
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>رقم هاتف الدعم</Label>
                      <Input 
                        placeholder="0550 00 00 00" 
                        className="glass-card h-12 rounded-xl text-left" 
                        dir="ltr"
                        value={supportPhone}
                        onChange={(e) => setSupportPhone(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>سياسة الإرجاع / شروط الاستخدام</Label>
                    <Textarea 
                      className="glass-card rounded-2xl min-h-[120px]" 
                      value={storePolicy}
                      onChange={(e) => setStorePolicy(e.target.value)}
                      placeholder="اكتب هنا شروط الإرجاع أو رسالة شكر للعميل..."
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="shipping" className="space-y-6">
          <Card className="glass-card border-white/5">
            <CardHeader>
              <CardTitle className="text-lg font-black">تحديث جماعي للأسعار</CardTitle>
              <CardDescription>تطبيق سعر موحد على جميع الولايات بضغطة واحدة.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div className="space-y-2">
                  <Label>توصيل للمنزل (دج)</Label>
                  <Input 
                    type="number" 
                    value={bulkHome} 
                    onChange={(e) => setBulkHome(e.target.value)}
                    className="glass-card h-12 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label>توصيل للمكتب (دج)</Label>
                  <Input 
                    type="number" 
                    value={bulkDesk} 
                    onChange={(e) => setBulkDesk(e.target.value)}
                    className="glass-card h-12 rounded-xl"
                  />
                </div>
                <Button onClick={applyBulkShipping} className="h-12 rounded-xl bg-accent hover:bg-accent/90">تطبيق على الكل</Button>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-white/5">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-black">أسعار الشحن لكل ولاية</CardTitle>
              <Input 
                placeholder="ابحث عن ولاية..." 
                className="max-w-xs glass-card h-10 rounded-xl"
                value={shippingSearch}
                onChange={(e) => setShippingSearch(e.target.value)}
              />
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredWilayas.map((w) => (
                  <div key={w.code} className="p-4 rounded-2xl border border-white/5 bg-white/[0.02] space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-black text-muted-foreground uppercase">{w.code}</span>
                      <span className="font-bold">{w.nameAr} ({w.nameFr})</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-[10px] uppercase font-black opacity-50 flex items-center gap-1">
                          <Home className="h-3 w-3" /> المنزل
                        </Label>
                        <Input 
                          type="number" 
                          value={shippingSettings[w.nameFr]?.home || 600}
                          onChange={(e) => handleRateChange(w.nameFr, 'home', e.target.value)}
                          className="glass-card h-10 rounded-xl text-xs font-bold"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] uppercase font-black opacity-50 flex items-center gap-1">
                          <Building2 className="h-3 w-3" /> المكتب
                        </Label>
                        <Input 
                          type="number" 
                          value={shippingSettings[w.nameFr]?.desk || 400}
                          onChange={(e) => handleRateChange(w.nameFr, 'desk', e.target.value)}
                          className="glass-card h-10 rounded-xl text-xs font-bold"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card className="glass-card border-white/5">
            <CardHeader>
              <CardTitle className="text-lg font-black">جلسات تسجيل الدخول</CardTitle>
              <CardDescription>الأجهزة النشطة حالياً التي تستخدم حسابك.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(profile?.loginHistory || [
                  { device: 'Chrome on MacOS', ip: '197.200.15.42', time: 'نشط الآن', isCurrent: true },
                  { device: 'Safari on iPhone', ip: '105.101.22.11', time: 'منذ ساعتين', isCurrent: false }
                ]).map((item: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center">
                        <Smartphone className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold">{item.device}</p>
                          {item.isCurrent && <Badge className="bg-emerald-500 text-white text-[8px] h-4 px-1.5 font-black uppercase">نشط الآن</Badge>}
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{item.ip} • {item.time}</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="text-rose-500 font-bold text-[10px] uppercase">إنهاء الجلسة</Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="account" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="glass-card border-white/5">
              <CardHeader>
                <CardTitle className="text-lg font-black flex items-center gap-2">
                  <Fingerprint className="h-5 w-5 text-primary" /> معلومات التاجر
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground uppercase tracking-widest">معرف التاجر الفريد (Merchant ID)</Label>
                  <div className="p-3 bg-white/5 rounded-xl font-mono text-xs break-all border border-white/5">
                    {user?.uid}
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-muted-foreground uppercase tracking-widest">البريد الإلكتروني المسجل</Label>
                  <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-bold">{user?.email}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card border-rose-500/20 bg-rose-500/5">
              <CardHeader>
                <CardTitle className="text-lg font-black text-rose-500 flex items-center gap-2">
                  <Trash2 className="h-5 w-5" /> منطقة الخطر
                </CardTitle>
                <CardDescription>حذف الحساب سيؤدي إلى مسح جميع البيانات بشكل نهائي.</CardDescription>
              </CardHeader>
              <CardContent>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" className="w-full h-12 rounded-xl font-black gap-2">
                      حذف الحساب نهائياً
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="glass-panel border-rose-500/50">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="text-xl font-black text-rose-500">هل أنت متأكد تماماً؟</AlertDialogTitle>
                      <AlertDialogDescription className="text-muted-foreground">
                        هذا الإجراء لا يمكن التراجع عنه. سيتم مسح جميع الطلبات، المنتجات، وإعدادات المتجر الخاصة بك من خوادمنا.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-2">
                      <AlertDialogCancel className="rounded-xl font-bold">إلغاء</AlertDialogCancel>
                      <AlertDialogAction 
                        onClick={async () => {
                          if (!user || !firestore || !auth.currentUser) return;
                          try {
                            const batch = writeBatch(firestore);
                            const ordersRef = collection(firestore, 'users', user.uid, 'orders');
                            const inventoryRef = collection(firestore, 'users', user.uid, 'inventory');
                            const [ordersSnap, inventorySnap] = await Promise.all([getDocs(ordersRef), getDocs(inventoryRef)]);
                            ordersSnap.forEach(d => batch.delete(d.ref));
                            inventorySnap.forEach(d => batch.delete(d.ref));
                            batch.delete(doc(firestore, 'users', user.uid));
                            await batch.commit();
                            await deleteUser(auth.currentUser);
                            window.location.href = '/';
                          } catch (e) {
                            toast({ variant: "destructive", title: "فشل الحذف", description: "يرجى إعادة تسجيل الدخول والمحاولة مرة أخرى." });
                          }
                        }}
                        className="rounded-xl bg-rose-500 text-white hover:bg-rose-600 font-black"
                      >
                        تأكيد الحذف النهائي
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
