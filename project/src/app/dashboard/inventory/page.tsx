"use client";

import { useState, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  AlertTriangle, 
  MoreVertical, 
  Box, 
  Edit2,
  Trash2,
  Package,
  Loader2,
  BoxSelect
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, doc, setDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export default function InventoryPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const inventoryQuery = useMemo(() => {
    if (!db || !user?.uid) return null;
    return query(collection(db, 'users', user.uid, 'inventory'), orderBy('createdAt', 'desc'));
  }, [db, user?.uid]);

  const { data: inventory, loading } = useCollection(inventoryQuery);

  const filteredInventory = useMemo(() => {
    if (!inventory) return [];
    return inventory.filter(item => 
      item.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.sku?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [inventory, searchTerm]);

  const stats = useMemo(() => {
    if (!inventory) return { totalItems: 0, lowStock: 0, totalValue: 0 };
    return {
      totalItems: inventory.length,
      lowStock: inventory.filter(i => (i.quantity || 0) < 5).length,
      totalValue: inventory.reduce((acc, i) => acc + ((i.sellingPrice || 0) * (i.quantity || 0)), 0)
    };
  }, [inventory]);

  async function handleAddProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user || !db) return;

    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const sku = formData.get('sku') as string;
    const quantity = parseInt(formData.get('quantity') as string);
    const costPrice = parseFloat(formData.get('costPrice') as string);
    const sellingPrice = parseFloat(formData.get('sellingPrice') as string);

    if (!name || !sku || isNaN(quantity) || isNaN(costPrice) || isNaN(sellingPrice)) {
      toast({ 
        variant: "destructive", 
        title: "خطأ في البيانات", 
        description: "يرجى التأكد من ملء جميع الحقول بشكل صحيح." 
      });
      setIsSubmitting(false);
      return;
    }

    const productRef = doc(collection(db, 'users', user.uid, 'inventory'));
    const productData = {
      id: productRef.id,
      name,
      sku,
      quantity,
      costPrice,
      sellingPrice,
      createdAt: new Date().toISOString(),
    };

    setDoc(productRef, productData)
      .then(() => {
        toast({ title: "تمت الإضافة بنجاح", description: `تم إضافة ${name} إلى المخزون.` });
        setIsAddingProduct(false);
      })
      .catch((error) => {
        const permissionError = new FirestorePermissionError({
          path: productRef.path,
          operation: 'create',
          requestResourceData: productData,
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  }

  async function handleDeleteProduct(id: string) {
    if (!user || !db) return;
    const productRef = doc(db, 'users', user.uid, 'inventory', id);
    deleteDoc(productRef)
      .then(() => {
        toast({ title: "تم الحذف", description: "تم مسح المنتج من المخزون." });
      })
      .catch((error) => {
        const permissionError = new FirestorePermissionError({
          path: productRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
      });
  }

  return (
    <div className="space-y-10 font-['Tajawal']">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">إدارة المخزون</h1>
          <p className="text-muted-foreground text-sm">تتبع المنتجات، مستويات التوافر، وتنبيهات المخزون المنخفض.</p>
        </div>

        <Dialog open={isAddingProduct} onOpenChange={setIsAddingProduct}>
          <DialogTrigger asChild>
            <Button className="bg-white text-black hover:bg-white/90 px-8 h-12 rounded-2xl text-xs font-black uppercase tracking-widest gap-2">
              <Plus className="h-4 w-4" /> إضافة منتج جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="glass-panel border-white/10 rounded-[2rem] max-w-lg">
            <form onSubmit={handleAddProduct}>
              <DialogHeader>
                <DialogTitle className="text-2xl font-black">إضافة منتج جديد</DialogTitle>
                <DialogDescription>أدخل تفاصيل المنتج ليتم إضافته إلى مخزونك.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-6 py-6 text-right">
                <div className="space-y-2">
                  <Label htmlFor="name">اسم المنتج</Label>
                  <Input id="name" name="name" placeholder="مثلاً: فأرة لاسلكية" className="glass-card h-12 rounded-xl text-right" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sku">SKU / رمز المنتج</Label>
                  <Input id="sku" name="sku" placeholder="MS-2024-X" className="glass-card h-12 rounded-xl text-right" required />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="quantity">الكمية</Label>
                    <Input id="quantity" name="quantity" type="number" min="0" placeholder="0" className="glass-card h-12 rounded-xl text-right" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="costPrice">سعر التكلفة</Label>
                    <Input id="costPrice" name="costPrice" type="number" min="0" placeholder="0" className="glass-card h-12 rounded-xl text-right" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sellingPrice">سعر البيع</Label>
                    <Input id="sellingPrice" name="sellingPrice" type="number" min="0" placeholder="0" className="glass-card h-12 rounded-xl text-right" required />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full h-14 rounded-2xl font-black text-lg" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "حفظ المنتج"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass-card border-white/5">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">إجمالي المنتجات</p>
              <h3 className="text-2xl font-black">{stats.totalItems}</h3>
            </div>
            <Box className="h-10 w-10 text-primary opacity-20" />
          </CardContent>
        </Card>
        <Card className="glass-card border-white/5">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">تنبيهات نقص المخزون</p>
              <h3 className="text-2xl font-black text-rose-500">{stats.lowStock}</h3>
            </div>
            <AlertTriangle className="h-10 w-10 text-rose-500 opacity-20" />
          </CardContent>
        </Card>
        <Card className="glass-card border-white/5">
          <CardContent className="p-6 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">قيمة المخزون (بيع)</p>
              <h3 className="text-2xl font-black text-emerald-400">
                {stats.totalValue.toLocaleString()} دج
              </h3>
            </div>
            <Package className="h-10 w-10 text-emerald-400 opacity-20" />
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-white transition-colors" />
          <input 
            placeholder="البحث باسم المنتج أو SKU..." 
            className="w-full pr-12 pl-4 h-14 glass-card rounded-2xl border-white/5 focus:border-white/20 transition-all text-sm outline-none bg-transparent text-right"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="glass-panel rounded-[2.5rem] overflow-hidden border-white/[0.03]">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/[0.03]">
                <th className="h-16 px-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground">المنتج / SKU</th>
                <th className="h-16 px-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground">الكمية</th>
                <th className="h-16 px-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground">سعر التكلفة</th>
                <th className="h-16 px-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground">سعر البيع</th>
                <th className="h-16 px-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground">الربح المتوقع</th>
                <th className="h-16 px-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-left">العمليات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.02]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-20 text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                    <p className="mt-4 text-muted-foreground text-sm font-bold">جاري تحميل المخزون...</p>
                  </td>
                </tr>
              ) : filteredInventory.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-24 text-center">
                    <BoxSelect className="h-16 w-16 mx-auto opacity-10 mb-6" />
                    <div className="space-y-1">
                      <p className="text-xl font-bold">المخزون فارغ</p>
                      <p className="text-muted-foreground font-medium">ابدأ بإضافة منتجاتك لتتبع مستويات المخزون.</p>
                    </div>
                  </td>
                </tr>
              ) : filteredInventory.map((item) => (
                <tr key={item.id} className="group hover:bg-white/[0.01] transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">{item.name}</span>
                      <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-tighter">{item.sku}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <span className={cn(
                        "font-black text-sm",
                        (item.quantity || 0) < 5 ? "text-rose-500" : "text-white"
                      )}>{item.quantity}</span>
                      {(item.quantity || 0) < 5 && (
                        <Badge className="bg-rose-500/10 text-rose-500 border-rose-500/20 text-[8px] font-black px-1.5 py-0.5">منخفض</Badge>
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-6 font-bold text-xs text-muted-foreground">{item.costPrice?.toLocaleString()} دج</td>
                  <td className="px-8 py-6 font-black text-sm">{item.sellingPrice?.toLocaleString()} دج</td>
                  <td className="px-8 py-6 font-bold text-xs text-emerald-400">
                    {((item.sellingPrice || 0) - (item.costPrice || 0)).toLocaleString()} دج
                  </td>
                  <td className="px-8 py-6 text-left">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-2xl hover:bg-white/5">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="glass-panel rounded-2xl border-white/10 p-2 min-w-[160px]">
                        <DropdownMenuItem className="rounded-xl gap-3 text-xs font-bold py-3 text-right justify-end cursor-pointer">
                          تعديل المنتج <Edit2 className="h-4 w-4" />
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="rounded-xl gap-3 text-xs font-bold py-3 text-right justify-end cursor-pointer text-rose-500"
                          onClick={() => handleDeleteProduct(item.id)}
                        >
                          حذف <Trash2 className="h-4 w-4" />
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
