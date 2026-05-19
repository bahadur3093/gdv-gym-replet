import { useLocation } from "wouter";
import {
  useListTodayGymEntries,
  useGymCheckIn,
  useGymCheckOut,
  getListTodayGymEntriesQueryKey,
} from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

function PageHeader() {
  const [, setLocation] = useLocation();
  const { logout } = useAuth();
  const queryClient = useQueryClient();

  return (
    <header className="border-b border-border bg-card px-6 py-3 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setLocation("/dashboard")}
          className="text-muted-foreground hover:text-foreground transition-colors"
          data-testid="button-back"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
            <path d="M19 12H5M12 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h1 className="font-semibold text-foreground">Gym Tracker</h1>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          logout();
          queryClient.clear();
          setLocation("/");
        }}
        data-testid="button-logout"
      >
        Sign out
      </Button>
    </header>
  );
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function duration(inAt: string, outAt: string | null) {
  if (!outAt) return null;
  const mins = Math.round((new Date(outAt).getTime() - new Date(inAt).getTime()) / 60000);
  if (mins < 60) return `${mins}m`;
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

export default function GymPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useListTodayGymEntries({
    query: { queryKey: getListTodayGymEntriesQueryKey() },
  });

  const checkInMutation = useGymCheckIn({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTodayGymEntriesQueryKey() });
        toast({ title: "Checked in", description: "You are now checked in to the gym" });
      },
      onError: (err: any) => {
        toast({ title: "Check-in failed", description: err?.data?.error ?? "Could not check in", variant: "destructive" });
      },
    },
  });

  const checkOutMutation = useGymCheckOut({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTodayGymEntriesQueryKey() });
        toast({ title: "Checked out", description: "Session recorded. Great work!" });
      },
      onError: (err: any) => {
        toast({ title: "Check-out failed", description: err?.data?.error ?? "Could not check out", variant: "destructive" });
      },
    },
  });

  const entries = data?.entries ?? [];
  const activeEntry = entries.find(
    (e) => !e.checked_out_at && e.user_id === user?.id
  );
  const myEntries = entries.filter((e) => e.user_id === user?.id);
  const inGymNow = entries.filter((e) => !e.checked_out_at);

  const handleCheckIn = () => {
    if (!user) return;
    checkInMutation.mutate({
      data: { name: user.name, villa_number: user.villa_number },
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <PageHeader />
      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">

        {/* My status card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">My Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {activeEntry ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-sm font-medium text-foreground">You are currently in the gym</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Checked in at {formatTime(activeEntry.checked_in_at)}
                </p>
                <Button
                  onClick={() => checkOutMutation.mutate({ id: activeEntry.id })}
                  disabled={checkOutMutation.isPending}
                  variant="outline"
                  data-testid="button-checkout"
                >
                  {checkOutMutation.isPending ? "Checking out..." : "Check Out"}
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">You are not checked in today.</p>
                <Button
                  onClick={handleCheckIn}
                  disabled={checkInMutation.isPending}
                  data-testid="button-checkin"
                >
                  {checkInMutation.isPending ? "Checking in..." : "Check In to Gym"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Current occupancy */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
              Currently in Gym
            </h2>
            <Badge variant="secondary" data-testid="badge-in-gym-count">{inGymNow.length} members</Badge>
          </div>
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-card border border-border rounded-xl">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-5 w-16" />
                </div>
              ))}
            </div>
          ) : inGymNow.length === 0 ? (
            <p className="text-sm text-muted-foreground py-2">No members currently in the gym</p>
          ) : (
            <div className="space-y-2">
              {inGymNow.map((entry) => (
                <div
                  key={entry.id}
                  data-testid={`row-active-${entry.id}`}
                  className="flex items-center justify-between p-3 bg-card border border-border rounded-xl"
                >
                  <div>
                    <p className="font-medium text-foreground text-sm">{entry.name}</p>
                    <p className="text-xs text-muted-foreground">Villa {entry.villa_number}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-muted-foreground">Since {formatTime(entry.checked_in_at)}</span>
                    {entry.user_id === user?.id && !entry.checked_out_at && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="ml-2"
                        onClick={() => checkOutMutation.mutate({ id: entry.id })}
                        disabled={checkOutMutation.isPending}
                        data-testid={`button-checkout-${entry.id}`}
                      >
                        Out
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Separator />

        {/* Today's full log */}
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Today's Full Log</h2>
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-card border border-border rounded-xl">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-5 w-24" />
                </div>
              ))}
            </div>
          ) : entries.length === 0 ? (
            <p className="text-sm text-muted-foreground py-2">No gym visits recorded today yet</p>
          ) : (
            <div className="space-y-2">
              {entries.map((entry) => {
                const dur = duration(entry.checked_in_at, entry.checked_out_at);
                const isMe = entry.user_id === user?.id;
                return (
                  <div
                    key={entry.id}
                    data-testid={`row-log-${entry.id}`}
                    className={`flex items-center justify-between p-3 rounded-xl border ${
                      isMe ? "bg-primary/5 border-primary/20" : "bg-card border-border"
                    }`}
                  >
                    <div>
                      <p className="font-medium text-foreground text-sm">
                        {entry.name}
                        {isMe && <span className="ml-1.5 text-xs text-primary">(you)</span>}
                      </p>
                      <p className="text-xs text-muted-foreground">Villa {entry.villa_number}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-foreground">
                        {formatTime(entry.checked_in_at)}
                        {entry.checked_out_at && ` → ${formatTime(entry.checked_out_at)}`}
                      </p>
                      {dur && <p className="text-xs text-muted-foreground">{dur}</p>}
                      {!entry.checked_out_at && (
                        <Badge variant="secondary" className="text-[10px] mt-0.5">Active</Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
