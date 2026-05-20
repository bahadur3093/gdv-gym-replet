'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useApi } from '@/hooks/use-api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface DashboardStats {
  total_sessions: number;
  sessions_this_week: number;
  gym_visits_today: number;
  current_month_maintenance_status: 'paid' | 'due';
  last_session?: {
    title: string;
    focus_area: string;
    intensity: string;
    ai_tip?: string;
    status: string;
    completed_exercises: number;
    total_exercises: number;
    session_date: string;
  };
  maintenance_paid_months: number;
  maintenance_total_months: number;
}

function NavBar({ onLogout }: { onLogout: () => void }) {
  const router = useRouter();
  const { user } = useAuth();
  return (
    <header className="border-b border-border/50 bg-card/80 backdrop-blur-3xl backdrop-saturate-[180%] px-6 py-3 flex items-center justify-between sticky top-0 z-10 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg gradient-mesh glow-shadow-sm flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 text-white">
            <path d="M6 4v16M18 4v16M6 12h12M3 6h3M3 18h3M18 6h3M18 18h3" strokeLinecap="round" />
          </svg>
        </div>
        <span className="font-semibold text-sm text-foreground">Green Palms Gym</span>
      </div>
      <nav className="hidden md:flex items-center gap-1">
        {[
          { label: "Dashboard", path: "/dashboard" },
          { label: "Gym Tracker", path: "/gym" },
          { label: "Session Planner", path: "/session-planner" },
          { label: "Maintenance", path: "/maintenance" },
        ].map((item) => (
          <button
            key={item.path}
            onClick={() => router.push(item.path)}
            className="px-3 py-1.5 text-sm rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            {item.label}
          </button>
        ))}
      </nav>
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground hidden md:block">{user?.name} • {user?.villa_number}</span>
        <Button variant="ghost" size="sm" onClick={onLogout} data-testid="button-logout">Sign out</Button>
      </div>
    </header>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const api = useApi();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    loadStats();
  }, [isAuthenticated]);

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const maintenanceColor =
    stats?.current_month_maintenance_status === "paid"
      ? "bg-emerald-500/10 text-emerald-700 border-emerald-500/20"
      : "bg-amber-500/10 text-amber-700 border-amber-500/20";

  return (
    <div className="min-h-screen bg-background">
      <NavBar onLogout={handleLogout} />
      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Good day, {user?.name?.split(" ")[0]}
          </h1>
          <p className="text-muted-foreground mt-1">Villa {user?.villa_number} • Here is your fitness summary</p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="pt-6">
                  <div className="h-8 w-16 mb-2 bg-muted animate-pulse rounded" />
                  <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                </CardContent>
              </Card>
            ))
          ) : (
            <>
              <Card data-testid="stat-total-sessions">
                <CardContent className="pt-6">
                  <p className="text-3xl font-bold text-foreground">{stats?.total_sessions ?? 0}</p>
                  <p className="text-sm text-muted-foreground mt-1">Total Sessions</p>
                </CardContent>
              </Card>
              <Card data-testid="stat-sessions-week">
                <CardContent className="pt-6">
                  <p className="text-3xl font-bold text-foreground">{stats?.sessions_this_week ?? 0}</p>
                  <p className="text-sm text-muted-foreground mt-1">This Week</p>
                </CardContent>
              </Card>
              <Card data-testid="stat-gym-today">
                <CardContent className="pt-6">
                  <p className="text-3xl font-bold text-foreground">{stats?.gym_visits_today ?? 0}</p>
                  <p className="text-sm text-muted-foreground mt-1">Gym Today</p>
                </CardContent>
              </Card>
              <Card data-testid="stat-maintenance">
                <CardContent className="pt-6">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${maintenanceColor}`}>
                    {stats?.current_month_maintenance_status === "paid" ? "Paid" : "Due"}
                  </span>
                  <p className="text-sm text-muted-foreground mt-1">Maintenance</p>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Quick actions */}
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              onClick={() => router.push("/gym")}
              data-testid="link-gym"
              className="flex items-center gap-4 p-4 floating-card rounded-xl text-left hover:border-glow hover:scale-[1.02] transition-all duration-200 group"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 group-hover:glow-shadow-sm transition-all duration-200">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 text-primary">
                  <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-foreground">Gym Tracker</p>
                <p className="text-xs text-muted-foreground">Check in or out</p>
              </div>
            </button>
            <button
              onClick={() => router.push("/session-planner")}
              data-testid="link-session-planner"
              className="flex items-center gap-4 p-4 floating-card rounded-xl text-left hover:border-glow hover:scale-[1.02] transition-all duration-200 group"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 group-hover:glow-shadow-sm transition-all duration-200">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 text-primary">
                  <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-foreground">AI Session Planner</p>
                <p className="text-xs text-muted-foreground">Generate a workout</p>
              </div>
            </button>
            <button
              onClick={() => router.push("/maintenance")}
              data-testid="link-maintenance"
              className="flex items-center gap-4 p-4 floating-card rounded-xl text-left hover:border-glow hover:scale-[1.02] transition-all duration-200 group"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 group-hover:glow-shadow-sm transition-all duration-200">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 text-primary">
                  <path d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-foreground">Maintenance</p>
                <p className="text-xs text-muted-foreground">View payment status</p>
              </div>
            </button>
          </div>
        </div>

        {/* Last session */}
        {!loading && stats?.last_session && (
          <div>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Last Session</h2>
            <Card>
              <CardContent className="pt-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-foreground" data-testid="text-last-session-title">{stats.last_session.title}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {stats.last_session.focus_area} • {stats.last_session.intensity} intensity
                    </p>
                    {stats.last_session.ai_tip && (
                      <p className="text-sm text-muted-foreground mt-2 italic border-l-2 border-primary/30 pl-3">
                        {stats.last_session.ai_tip}
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <Badge variant={stats.last_session.status === "completed" ? "default" : "secondary"}>
                      {stats.last_session.completed_exercises}/{stats.last_session.total_exercises} done
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1">{stats.last_session.session_date}</p>
                  </div>
                </div>
                <Separator className="my-4" />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push("/session-planner")}
                  data-testid="button-go-planner"
                >
                  Plan next session
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Maintenance summary */}
        {!loading && stats && (
          <div>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Maintenance Overview</h2>
            <Card>
              <CardContent className="pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">Months paid this year</p>
                    <p className="text-sm text-muted-foreground">Villa {user?.villa_number}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-foreground" data-testid="text-paid-months">
                      {stats.maintenance_paid_months}
                      <span className="text-base font-normal text-muted-foreground">/{stats.maintenance_total_months}</span>
                    </p>
                  </div>
                </div>
                {stats.current_month_maintenance_status !== "paid" && (
                  <>
                    <Separator className="my-3" />
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-amber-600 font-medium">Current month payment due</p>
                      <Button size="sm" onClick={() => router.push("/maintenance")} data-testid="button-go-maintenance">
                        Pay now
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}