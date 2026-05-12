"use client";

import { useState, useEffect } from 'react';
import { 
  Megaphone, 
  AlertTriangle, 
  Info, 
  CheckCircle, 
  Loader2,
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useFirestore, useDoc } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function GerantBroadcastPage() {
  const db = useFirestore();
  const configRef = doc(db, 'config', 'global');
  const { data: config } = useDoc(configRef);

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
      toast({ title: "Broadcast Sent", description: "Global banner is now live." });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Update failed." });
    } finally {
      setIsSaving(false);
    }
  }

  async function clearBroadcast() {
    setIsSaving(true);
    try {
      await setDoc(configRef, { announcement: null, announcementType: 'info' }, { merge: true });
      setAnnouncement('');
      toast({ title: "Banner Removed", description: "Broadcast cleared from all merchant views." });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Clear failed." });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black">Broadcast Center</h1>
        <p className="text-muted-foreground">Announce updates, maintenance, or news to all active merchants.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-black/40 border-white/5 rounded-[2.5rem]">
          <CardHeader className="p-8">
            <CardTitle className="text-lg font-black">Edit Announcement</CardTitle>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            <div className="space-y-4">
              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Message</Label>
              <Textarea 
                placeholder="Type your system-wide message..." 
                className="bg-white/5 border-white/5 rounded-2xl min-h-[150px] p-6 text-sm"
                value={announcement}
                onChange={(e) => setAnnouncement(e.target.value)}
              />
            </div>

            <div className="space-y-4">
              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Alert Style</Label>
              <RadioGroup value={announcementType} onValueChange={setAnnouncementType} className="grid grid-cols-3 gap-4">
                {[
                  { id: 'info', label: 'Info', icon: Info, color: 'bg-blue-600' },
                  { id: 'warning', label: 'Warning', icon: AlertTriangle, color: 'bg-amber-600' },
                  { id: 'success', label: 'News', icon: CheckCircle, color: 'bg-emerald-600' },
                ].map((type) => (
                  <div key={type.id}>
                    <RadioGroupItem value={type.id} id={type.id} className="sr-only" />
                    <Label 
                      htmlFor={type.id}
                      className={cn(
                        "flex flex-col items-center gap-3 p-4 rounded-2xl border cursor-pointer transition-all",
                        announcementType === type.id ? "bg-white/10 border-white/20" : "bg-white/5 border-white/5 opacity-50"
                      )}
                    >
                      <div className={cn("h-4 w-4 rounded-full", type.color)} />
                      <span className="text-[10px] font-black uppercase">{type.label}</span>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="flex gap-4 pt-4">
              <Button 
                className="flex-1 h-14 rounded-2xl font-black gap-2"
                onClick={handleBroadcast}
                disabled={isSaving}
              >
                {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Megaphone className="h-5 w-5" />}
                Publish Banner
              </Button>
              <Button 
                variant="outline" 
                className="h-14 w-14 rounded-2xl border-rose-500/20 text-rose-500"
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
          </CardHeader>
          <CardContent className="p-8 flex items-center justify-center">
             <div className="w-full max-w-sm h-64 border border-white/5 rounded-3xl bg-white/5 flex flex-col">
                <div className="h-8 border-b border-white/5 bg-white/5" />
                {announcement ? (
                  <div className={cn(
                    "p-3 text-[10px] font-bold text-center",
                    announcementType === 'info' ? "bg-blue-600" : 
                    announcementType === 'warning' ? "bg-amber-600 text-black" : 
                    "bg-emerald-600"
                  )}>
                    {announcement}
                  </div>
                ) : (
                  <div className="p-8 text-center text-xs opacity-20 italic">No active banner</div>
                )}
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
