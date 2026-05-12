
"use client";

import { useState, useEffect } from 'react';
import { 
  Megaphone, 
  AlertTriangle, 
  Info, 
  CheckCircle, 
  Save, 
  Loader2,
  Trash2,
  Monitor
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useFirestore, useDoc } from '@/firebase';
import { doc, setDoc, deleteDoc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function AdminBroadcastPage() {
  const db = useFirestore();
  const configRef = doc(db, 'config', 'global');
  const { data: config, loading } = useDoc(configRef);

  const [announcement, setAnnouncement] = useState('');
  const [announcementType, setAnnouncementType] = useState('info');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (config) {
      setAnnouncement(config.announcement || '');
      setAnnouncementType(config.announcementType || 'info');
    }
  }, [config]);

  async function handleBroadcast() {
    setIsSaving(true);
    try {
      await setDoc(configRef, {
        announcement,
        announcementType,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      toast({ title: "Broadcast Sent", description: "Global announcement is now live." });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to update broadcast." });
    } finally {
      setIsSaving(false);
    }
  }

  async function clearBroadcast() {
    setIsSaving(true);
    try {
      await setDoc(configRef, { announcement: null, announcementType: 'info' }, { merge: true });
      setAnnouncement('');
      toast({ title: "Broadcast Cleared", description: "Announcement removed from all dashboards." });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to clear broadcast." });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black">Broadcast Center</h1>
        <p className="text-muted-foreground">Send global notifications and alerts to all platform merchants.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-black/40 border-white/5 rounded-[2.5rem]">
          <CardHeader className="p-8">
            <CardTitle className="text-lg font-black">New Announcement</CardTitle>
            <CardDescription>This message will appear at the top of every merchant's dashboard layout.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            <div className="space-y-4">
              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Announcement Content</Label>
              <Textarea 
                placeholder="Ex: System maintenance scheduled for tonight at 23:00..." 
                className="bg-white/5 border-white/5 rounded-2xl min-h-[150px] p-6 text-sm"
                value={announcement}
                onChange={(e) => setAnnouncement(e.target.value)}
              />
            </div>

            <div className="space-y-4">
              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Alert Type</Label>
              <RadioGroup value={announcementType} onValueChange={setAnnouncementType} className="grid grid-cols-3 gap-4">
                {[
                  { id: 'info', label: 'Info', icon: Info, color: 'border-blue-500/50 bg-blue-500/5 text-blue-500' },
                  { id: 'warning', label: 'Warning', icon: AlertTriangle, color: 'border-amber-500/50 bg-amber-500/5 text-amber-500' },
                  { id: 'success', label: 'News', icon: CheckCircle, color: 'border-emerald-500/50 bg-emerald-500/5 text-emerald-400' },
                ].map((type) => (
                  <div key={type.id}>
                    <RadioGroupItem value={type.id} id={type.id} className="sr-only" />
                    <Label 
                      htmlFor={type.id}
                      className={cn(
                        "flex flex-col items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-all",
                        announcementType === type.id ? type.color : "bg-white/5 border-white/5 opacity-50"
                      )}
                    >
                      <type.icon className="h-5 w-5" />
                      <span className="text-[10px] font-black uppercase">{type.label}</span>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="flex gap-4 pt-4">
              <Button 
                className="flex-1 h-14 rounded-2xl font-black gap-2 shadow-xl shadow-primary/10"
                onClick={handleBroadcast}
                disabled={isSaving}
              >
                {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Megaphone className="h-5 w-5" />}
                Publish Announcement
              </Button>
              <Button 
                variant="outline" 
                className="h-14 w-14 rounded-2xl border-rose-500/20 text-rose-500 hover:bg-rose-500/5"
                onClick={clearBroadcast}
                disabled={isSaving}
              >
                <Trash2 className="h-5 w-5" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-black/40 border-white/5 rounded-[2.5rem]">
          <CardHeader className="p-8">
            <CardTitle className="text-lg font-black">Live Preview</CardTitle>
            <CardDescription>How merchants will see your announcement.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 flex items-center justify-center min-h-[300px]">
            <div className="w-full max-w-sm space-y-6">
              <div className="bg-[#111] border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
                <div className="h-10 border-b border-white/5 bg-white/5 flex items-center px-4 gap-2">
                  <div className="flex gap-1.5">
                    <div className="h-2 w-2 rounded-full bg-rose-500/50" />
                    <div className="h-2 w-2 rounded-full bg-amber-500/50" />
                    <div className="h-2 w-2 rounded-full bg-emerald-500/50" />
                  </div>
                  <div className="h-4 w-32 bg-white/5 rounded-full" />
                </div>
                
                {announcement ? (
                  <div className={cn(
                    "p-4 flex items-center gap-3 text-xs font-bold animate-pulse",
                    announcementType === 'info' ? "bg-blue-600 text-white" : 
                    announcementType === 'warning' ? "bg-amber-600 text-black" : 
                    "bg-emerald-600 text-white"
                  )}>
                    <Megaphone className="h-4 w-4 shrink-0" />
                    <p className="line-clamp-2">{announcement}</p>
                  </div>
                ) : (
                  <div className="p-8 text-center text-xs text-muted-foreground font-bold italic">
                    No active announcement
                  </div>
                )}
                
                <div className="p-8 space-y-4">
                   <div className="h-4 w-1/2 bg-white/5 rounded-full" />
                   <div className="h-4 w-full bg-white/5 rounded-full" />
                   <div className="h-20 w-full bg-white/5 rounded-2xl" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
