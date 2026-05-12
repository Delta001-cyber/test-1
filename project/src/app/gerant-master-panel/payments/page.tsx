"use client";

import { useMemo, useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Eye, 
  Loader2, 
  ShieldCheck, 
  CreditCard
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useFirestore, useCollection } from '@/firebase';
import { collection, doc, updateDoc, query, where } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';

export default function GerantPaymentsPage() {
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
        expiryDate.setDate(expiryDate.getDate() + 30);
        
        await updateDoc(userRef, {
          subscriptionStatus: 'active',
          subscriptionExpiresAt: expiryDate.toISOString(),
          isPro: true,
          updatedAt: new Date().toISOString()
        });
        toast({ title: "Approved", description: "Merchant is now active." });
      } else {
        await updateDoc(userRef, {
          subscriptionStatus: 'inactive',
          updatedAt: new Date().toISOString()
        });
        toast({ title: "Rejected", description: "Payment request denied." });
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Action failed." });
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div className="space-y-10" dir="ltr">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black">Manual Payments</h1>
        <p className="text-muted-foreground">Verify BaridiMob transfers and activate subscriptions.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
          <div className="py-20 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          </div>
        ) : pendingUsers.length === 0 ? (
          <Card className="bg-black/40 border-white/5 rounded-3xl p-12 text-center">
            <CheckCircle2 className="h-16 w-16 mx-auto opacity-10 mb-6 text-emerald-500" />
            <p className="text-muted-foreground font-bold text-xl">Zero pending payment requests.</p>
          </Card>
        ) : pendingUsers.map((user) => (
          <Card key={user.id} className="bg-black/40 border-white/5 rounded-[2rem] overflow-hidden group hover:border-white/10 transition-all">
            <CardContent className="p-0">
              <div className="flex flex-col md:flex-row">
                <div className="flex-1 p-8 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-black">{user.displayName || 'New Merchant'}</h3>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                    <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 px-3 py-1 gap-2">
                      <Clock className="h-3 w-3" /> PENDING RECEIPT
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                      <p className="text-[10px] font-black text-muted-foreground uppercase mb-1">Requested Plan</p>
                      <p className="font-bold text-lg text-primary">{user.subscriptionType || 'Monthly'}</p>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-6">
                    <Button 
                      className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl h-12 gap-2"
                      onClick={() => handleAction(user.id, 'approve')}
                      disabled={processingId === user.id}
                    >
                      {processingId === user.id ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShieldCheck className="h-5 w-5" />}
                      Approve & Activate
                    </Button>
                    <Button 
                      variant="outline" 
                      className="border-rose-500/20 text-rose-500 hover:bg-rose-500/5 font-bold rounded-xl h-12"
                      onClick={() => handleAction(user.id, 'reject')}
                      disabled={processingId === user.id}
                    >
                      Reject
                    </Button>
                  </div>
                </div>

                <div className="w-full md:w-80 bg-white/5 border-l border-white/5 p-8 flex flex-col items-center justify-center text-center gap-4">
                  <div className="h-24 w-24 rounded-3xl bg-primary/10 flex items-center justify-center border border-primary/20">
                    <CreditCard className="h-10 w-10 text-primary" />
                  </div>
                  <Button variant="outline" className="w-full gap-2 rounded-xl border-white/10 h-11" disabled>
                    <Eye className="h-4 w-4" /> View Screenshot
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
