
"use client";

import { useState, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  MoreVertical, 
  Truck, 
  CheckCircle, 
  Clock,
  ArrowUpLeft,
  MessageCircle,
  Download,
  CheckSquare,
  Settings2,
  Trash2,
  Printer,
  Loader2,
  Package,
  ShoppingCart
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useUser, useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as QRCode from 'qrcode';

export default function OrdersPage() {
  const { user, profile } = useUser();
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState<string | null>(null);

  const ordersQuery = useMemo(() => {
    if (!db || !user?.uid) return null;
    return query(collection(db, 'users', user.uid, 'orders'), orderBy('createdAt', 'desc'));
  }, [db, user?.uid]);

  const { data: orders, loading } = useCollection(ordersQuery);

  const filteredOrders = useMemo(() => {
    if (!orders) return [];
    return orders.filter(o => 
      o.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      o.id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.phone?.includes(searchTerm)
    );
  }, [orders, searchTerm]);

  const toggleAll = () => {
    if (selectedOrders.length === filteredOrders.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(filteredOrders.map(o => o.id));
    }
  };

  const toggleOne = (id: string) => {
    if (selectedOrders.includes(id)) {
      setSelectedOrders(selectedOrders.filter(o => o !== id));
    } else {
      setSelectedOrders([...selectedOrders, id]);
    }
  };

  const handleWhatsAppClick = (order: any) => {
    const storeName = profile?.displayName || 'GerantDZ Store';
    const trackingLink = `https://gerantdz.app/track?id=${order.id}`;
    const message = `مرحباً ${order.customerName}، معكم ${storeName}. تم تأكيد طلبكم رقم #${order.id}. يمكنك تتبع حالة شحنتك عبر هذا الرابط: ${trackingLink}`;
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${order.phone.replace(/[^0-9]/g, '')}?text=${encodedMessage}`, '_blank');
  };

  const generatePDF = async (orderId: string) => {
    setIsGenerating(orderId);
    try {
      const order = orders.find(o => o.id === orderId);
      if (!order) return;

      const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a5' });
      const storeName = profile?.displayName || 'GerantDZ Store';
      
      // Header
      doc.setFontSize(20);
      doc.text(storeName, 10, 20);
      doc.setFontSize(10);
      doc.text(`فاتورة رقم: ${order.id}`, 10, 30);
      doc.text(`التاريخ: ${new Date(order.createdAt).toLocaleDateString('ar-DZ')}`, 10, 35);

      // Customer Info
      doc.setFontSize(12);
      doc.text('معلومات العميل:', 10, 50);
      doc.setFontSize(10);
      doc.text(`الاسم: ${order.customerName}`, 10, 55);
      doc.text(`الهاتف: ${order.phone}`, 10, 60);
      doc.text(`الولاية: ${order.wilaya}`, 10, 65);
      doc.text(`العنوان: ${order.address}`, 10, 70);

      // Items Table
      const tableData = order.items.map((item: any) => [
        item.name,
        item.quantity,
        `${item.price.toLocaleString()} دج`,
        `${(item.price * item.quantity).toLocaleString()} دج`
      ]);

      autoTable(doc, {
        startY: 80,
        head: [['المنتج', 'الكمية', 'سعر الوحدة', 'الإجمالي']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [30, 41, 59], halign: 'right' },
        styles: { font: 'helvetica', halign: 'right' },
      });

      // Totals
      const finalY = (doc as any).lastAutoTable.finalY + 10;
      doc.setFontSize(10);
      doc.text(`المجموع الفرعي: ${(order.totalAmount - order.shippingCost).toLocaleString()} دج`, 100, finalY);
      doc.text(`تكلفة الشحن: ${order.shippingCost.toLocaleString()} دج`, 100, finalY + 5);
      doc.setFontSize(14);
      doc.setTextColor(22, 101, 52); // Dark Green
      doc.text(`الإجمالي الكلي: ${order.totalAmount.toLocaleString()} دج`, 100, finalY + 15);

      // QR Code
      const qrDataUrl = await QRCode.toDataURL(`https://gerantdz.app/track?id=${order.id}`);
      doc.addImage(qrDataUrl, 'PNG', 10, finalY, 30, 30);
      doc.setFontSize(8);
      doc.setTextColor(0, 0, 0);
      doc.text('امسح للتتبع', 15, finalY + 35);

      doc.save(`Invoice_${order.id}.pdf`);
      toast({ title: "تم استخراج الفاتورة", description: `تم تحميل فاتورة الطلب ${order.id}.` });
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: "خطأ", description: "تعذر استخراج فاتورة PDF." });
    } finally {
      setIsGenerating(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'delivered':
        return <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider gap-1.5"><CheckCircle className="h-3 w-3" /> تم التوصيل</Badge>;
      case 'shipped':
        return <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider gap-1.5"><Truck className="h-3 w-3" /> تم الشحن</Badge>;
      default:
        return <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/20 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider gap-1.5"><Clock className="h-3 w-3" /> قيد المعالجة</Badge>;
    }
  };

  return (
    <div className="space-y-10 font-['Tajawal']">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">إدارة الطلبات</h1>
          <p className="text-muted-foreground text-sm">تحكم كامل في دورة حياة الطلب وتوليد المستندات.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button 
            className="w-full sm:w-auto bg-white text-black hover:bg-white/90 px-8 h-12 rounded-2xl text-xs font-black uppercase tracking-widest gap-2"
            onClick={() => window.location.href = '/dashboard/orders/new'}
          >
            <Plus className="h-4 w-4" /> إنشاء طلب جديد
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-white transition-colors" />
          <input 
            placeholder="البحث بالاسم، المعرف، أو الهاتف..." 
            className="w-full pr-12 pl-4 h-14 glass-card rounded-2xl border-white/5 focus:border-white/20 transition-all text-sm outline-none bg-transparent"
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
                <th className="h-16 px-6">
                  <div 
                    className={cn(
                      "h-5 w-5 rounded border flex items-center justify-center cursor-pointer transition-colors",
                      selectedOrders.length === filteredOrders.length && filteredOrders.length > 0 ? "border-primary bg-primary/10" : "border-white/20"
                    )}
                    onClick={toggleAll}
                  >
                    {selectedOrders.length === filteredOrders.length && filteredOrders.length > 0 && <CheckSquare className="h-4 w-4 text-primary" />}
                  </div>
                </th>
                <th className="h-16 px-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">رقم الطلب</th>
                <th className="h-16 px-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">العميل</th>
                <th className="h-16 px-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">المبلغ</th>
                <th className="h-16 px-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">الحالة</th>
                <th className="h-16 px-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground text-left">العمليات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.02]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-20 text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                    <p className="mt-4 text-muted-foreground font-bold">جاري تحميل الطلبات...</p>
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-24 text-center">
                    <ShoppingCart className="h-16 w-16 mx-auto opacity-10 mb-6" />
                    <div className="space-y-1">
                      <p className="text-xl font-bold">لا توجد طلبات بعد</p>
                      <p className="text-muted-foreground font-medium">ابدأ بإضافة أول عملية بيع لمتجرك.</p>
                    </div>
                  </td>
                </tr>
              ) : filteredOrders.map((order) => (
                <tr key={order.id} className={cn(
                  "group hover:bg-white/[0.02] transition-colors",
                  selectedOrders.includes(order.id) && "bg-white/[0.04]"
                )}>
                  <td className="px-6 py-6">
                    <div 
                      className={cn(
                        "h-5 w-5 rounded border flex items-center justify-center cursor-pointer transition-colors",
                        selectedOrders.includes(order.id) ? "border-primary bg-primary/10" : "border-white/10"
                      )}
                      onClick={() => toggleOne(order.id)}
                    >
                      {selectedOrders.includes(order.id) && <CheckSquare className="h-4 w-4 text-primary" />}
                    </div>
                  </td>
                  <td className="px-6 py-6 font-black text-xs text-white/50">{order.id}</td>
                  <td className="px-6 py-6">
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">{order.customerName}</span>
                      <span className="text-[10px] text-muted-foreground" dir="ltr">{order.phone}</span>
                    </div>
                  </td>
                  <td className="px-6 py-6 font-black text-sm">{order.totalAmount?.toLocaleString()} دج</td>
                  <td className="px-6 py-6">{getStatusBadge(order.status)}</td>
                  <td className="px-6 py-6 text-left">
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-9 w-9 rounded-xl hover:bg-emerald-500/10 text-emerald-500"
                        onClick={() => handleWhatsAppClick(order)}
                      >
                        <MessageCircle className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-9 w-9 rounded-xl hover:bg-primary/10 text-primary"
                        onClick={() => generatePDF(order.id)}
                        disabled={isGenerating === order.id}
                      >
                        {isGenerating === order.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Printer className="h-4 w-4" />}
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-white/5">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="glass-panel rounded-2xl border-white/10 p-2 min-w-[180px]">
                          <DropdownMenuItem 
                            className="flex items-center w-full rounded-xl gap-3 text-xs font-bold py-3 cursor-pointer"
                            onClick={() => window.location.href = `/dashboard/orders/${order.id}`}
                          >
                            عرض التفاصيل <ArrowUpLeft className="h-4 w-4" />
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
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
