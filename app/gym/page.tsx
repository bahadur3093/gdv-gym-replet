'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useApi } from '@/hooks/use-api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, CheckCircle, Clock, LogIn, LogOut as LogOutIcon } from 'lucide-react';
import { toast } from 'sonner';

interface GymEntry {
  id: number;
  userId: number;
  checkInTime: string;
  checkOutTime?: string;
  durationMinutes?: number;
  notes?: string;
}

interface GymStatus {
  isCheckedIn: boolean;
  entry?: {
    id: number;
    checkInTime: string;
    notes?: string;
  };
}

export default function GymPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const api = useApi();
  const [status, setStatus] = useState<GymStatus | null>(null);
  const [entries, setEntries] = useState<GymEntry[]>([]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    loadData();
  }, [isAuthenticated]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statusData, entriesData] = await Promise.all([
        api.getGymStatus(),
        api.getGymEntries('month'),
      ]);
      setStatus(statusData);
      setEntries(entriesData.entries || []);
    } catch (error) {
      console.error('Failed to load gym data:', error);
      toast.error('Failed to load gym data');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      setActionLoading(true);
      await api.checkIn(notes);
      toast.success('Checked in successfully!');
      setNotes('');
      await loadData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to check in');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setActionLoading(true);
      await api.checkOut();
      toast.success('Checked out successfully!');
      await loadData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to check out');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-3xl backdrop-saturate-[180%] shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => router.push('/dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Gym Tracker</h1>
          <p className="text-muted-foreground">Track your gym visits and workout duration</p>
        </div>

        {/* Check-in/Check-out Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {status?.isCheckedIn ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  Currently Checked In
                </>
              ) : (
                <>
                  <Clock className="h-5 w-5" />
                  Ready to Check In
                </>
              )}
            </CardTitle>
            <CardDescription>
              {status?.isCheckedIn
                ? `Checked in at ${new Date(status.entry!.checkInTime).toLocaleTimeString()}`
                : 'Start your workout session'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!status?.isCheckedIn ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="e.g., Leg day, Upper body, Cardio..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                  />
                </div>
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleCheckIn}
                  disabled={actionLoading}
                >
                  <LogIn className="mr-2 h-5 w-5" />
                  {actionLoading ? 'Checking in...' : 'Check In'}
                </Button>
              </>
            ) : (
              <>
                {status.entry?.notes && (
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="text-sm font-medium mb-1">Session Notes:</p>
                    <p className="text-sm text-muted-foreground">{status.entry.notes}</p>
                  </div>
                )}
                <Button
                  className="w-full"
                  size="lg"
                  variant="destructive"
                  onClick={handleCheckOut}
                  disabled={actionLoading}
                >
                  <LogOutIcon className="mr-2 h-5 w-5" />
                  {actionLoading ? 'Checking out...' : 'Check Out'}
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        {/* Recent Entries */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Visits</CardTitle>
            <CardDescription>Your gym visits this month</CardDescription>
          </CardHeader>
          <CardContent>
            {entries.length > 0 ? (
              <div className="space-y-4">
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="font-medium">
                        {new Date(entry.checkInTime).toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(entry.checkInTime).toLocaleTimeString()} -{' '}
                        {entry.checkOutTime
                          ? new Date(entry.checkOutTime).toLocaleTimeString()
                          : 'In progress'}
                      </p>
                      {entry.notes && (
                        <p className="text-sm text-muted-foreground mt-1">{entry.notes}</p>
                      )}
                    </div>
                    <div className="text-right">
                      {entry.durationMinutes ? (
                        <>
                          <p className="font-bold text-lg">
                            {formatDuration(entry.durationMinutes)}
                          </p>
                          <p className="text-xs text-muted-foreground">Duration</p>
                        </>
                      ) : (
                        <p className="text-sm text-yellow-600 font-medium">Active</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No gym visits this month. Check in to start tracking!
              </p>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}