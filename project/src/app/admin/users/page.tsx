
"use client";

import { useState, useMemo } from 'react';
import { 
  Search, 
  MoreVertical, 
  UserPlus, 
  Shield, 
  ExternalLink,
  Ban,
  CheckCircle2,
  Mail,
  Calendar,
  Loader2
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
import { Input } from '@/components/ui/input';
import { useFirestore, useCollection } from '@/firebase';
import { collection, doc, updateDoc, query, orderBy } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';

export default function AdminUsersPage() {
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');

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

  async function toggleSubscription(userId: string, currentStatus: string) {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    const userRef = doc(db, 'users', userId);
    try {
      await updateDoc(userRef, { 
        subscriptionStatus: newStatus,
        subscriptionExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      });
      toast({ title: "Status Updated", description: `Merchant is now ${newStatus}.` });
    } catch (e) {
      toast({ variant: "destructive", title: "Update Failed", description: "Could not update merchant status." });
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-black">Merchant Registry</h1>
          <p className="text-muted-foreground">Manage merchant accounts, access levels, and subscriptions.</p>
        </div>
      </div>

      <div className="relative group max-w-xl">
        <Search className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-white transition-colors" />
        <Input 
          placeholder="Search by name, email, or Merchant ID..." 
          className="w-full pr-12 pl-4 h-14 bg-black/40 border-white/5 rounded-2xl focus:border-white/20 transition-all text-sm outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="bg-black/40 rounded-[2.5rem] overflow-hidden border border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/[0.05]">
                <th className="h-16 px-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Merchant</th>
                <th className="h-16 px-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Subscription</th>
                <th className="h-16 px-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Joined Date</th>
                <th className="h-16 px-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</th>
                <th className="h-16 px-8 text-[10px] font-black uppercase tracking-widest text-muted-foreground text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.02]">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-20 text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                    <p className="mt-4 text-muted-foreground font-bold">Loading merchants...</p>
                  </td>
                </tr>
              ) : filteredUsers.map((user) => (
                <tr key={user.id} className="group hover:bg-white/[0.01] transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4 justify-end">
                      <div className="text-right">
                        <p className="font-bold text-sm">{user.displayName || 'Unnamed Merchant'}</p>
                        <p className="text-[10px] text-muted-foreground flex items-center gap-1 justify-end">
                          <Mail className="h-3 w-3" /> {user.email}
                        </p>
                      </div>
                      <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center font-black">
                        {user.displayName?.[0] || 'U'}
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <Badge variant="outline" className="border-white/10 text-[10px] font-black uppercase px-3 py-1">
                      {user.subscriptionType || 'Free'}
                    </Badge>
                  </td>
                  <td className="px-8 py-6 text-xs text-muted-foreground font-medium">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
                  </td>
                  <td className="px-8 py-6">
                    <Badge className={cn(
                      "text-[10px] font-black uppercase px-3 py-1 rounded-full",
                      user.subscriptionStatus === 'active' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-rose-500/10 text-rose-500 border-rose-500/20"
                    )}>
                      {user.subscriptionStatus || 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-8 py-6 text-left">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-white/5">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="bg-[#0a0a0a] border-white/10 rounded-2xl p-2 min-w-[200px] text-white">
                        <DropdownMenuItem 
                          className="rounded-xl gap-3 text-xs font-bold py-3 cursor-pointer justify-end text-right"
                          onClick={() => toggleSubscription(user.id, user.subscriptionStatus)}
                        >
                          {user.subscriptionStatus === 'active' ? 'Deactivate Subscription' : 'Activate Subscription'}
                          {user.subscriptionStatus === 'active' ? <Ban className="h-4 w-4 text-rose-500" /> : <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-white/5" />
                        <DropdownMenuItem className="rounded-xl gap-3 text-xs font-bold py-3 cursor-pointer justify-end text-right">
                          View Store Details <ExternalLink className="h-4 w-4" />
                        </DropdownMenuItem>
                        <DropdownMenuItem className="rounded-xl gap-3 text-xs font-bold py-3 cursor-pointer justify-end text-right text-rose-500">
                          Suspend Account <Shield className="h-4 w-4" />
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
