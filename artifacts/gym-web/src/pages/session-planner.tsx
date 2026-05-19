import { useState } from "react";
import { useLocation } from "wouter";
import {
  useGenerateSession,
  useCreateSession,
  useUpdateSession,
  useDeleteSession,
  useListSessions,
  getListSessionsQueryKey,
  type SessionPlan,
  type GymSession,
} from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Checkbox } from "@/components/ui/checkbox";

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
        <h1 className="font-semibold text-foreground">AI Session Planner</h1>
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

const FOCUS_AREAS = [
  "Full Body", "Upper Body", "Lower Body", "Core", "Cardio",
  "Chest & Shoulders", "Back & Biceps", "Legs & Glutes", "HIIT", "Flexibility & Mobility",
];

const INTENSITY_LEVELS = ["Light", "Moderate", "Intense"];

interface ExerciseItem {
  name: string;
  sets: string;
  reps: string;
  rest: string;
  done: boolean;
}

export default function SessionPlannerPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [focusArea, setFocusArea] = useState("");
  const [intensity, setIntensity] = useState("");
  const [notes, setNotes] = useState("");
  const [generatedPlan, setGeneratedPlan] = useState<SessionPlan | null>(null);
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [expandedSession, setExpandedSession] = useState<number | null>(null);

  const { data: sessionsData, isLoading: sessionsLoading } = useListSessions({
    query: { queryKey: getListSessionsQueryKey() },
  });

  const generateMutation = useGenerateSession({
    mutation: {
      onSuccess: (data) => {
        setGeneratedPlan(data.plan);
        setExercises(data.plan.exercises.map((e) => ({ ...e, done: false })));
        toast({ title: "Session generated!", description: "Your AI workout plan is ready" });
      },
      onError: (err: any) => {
        toast({ title: "Generation failed", description: err?.data?.error ?? "Could not generate session", variant: "destructive" });
      },
    },
  });

  const saveMutation = useCreateSession({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListSessionsQueryKey() });
        toast({ title: "Session saved!", description: "Your session has been logged" });
        setGeneratedPlan(null);
        setExercises([]);
      },
      onError: (err: any) => {
        toast({ title: "Save failed", description: err?.data?.error ?? "Could not save session", variant: "destructive" });
      },
    },
  });

  const updateMutation = useUpdateSession({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListSessionsQueryKey() });
        toast({ title: "Session updated" });
      },
    },
  });

  const deleteMutation = useDeleteSession({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListSessionsQueryKey() });
        toast({ title: "Session deleted" });
      },
      onError: () => {
        toast({ title: "Delete failed", variant: "destructive" });
      },
    },
  });

  const handleGenerate = () => {
    if (!focusArea || !intensity) {
      toast({ title: "Select focus area and intensity", variant: "destructive" });
      return;
    }
    generateMutation.mutate({ data: { focus_area: focusArea, intensity, notes: notes || null } });
  };

  const handleSave = () => {
    if (!generatedPlan) return;
    saveMutation.mutate({
      data: {
        title: generatedPlan.title,
        focus_area: focusArea,
        intensity,
        duration: generatedPlan.duration,
        estimated_calories: generatedPlan.estimated_calories,
        ai_tip: generatedPlan.ai_tip,
        exercises,
        notes: notes || null,
        session_date: new Date().toISOString().slice(0, 10),
      },
    });
  };

  const toggleExercise = (idx: number) => {
    setExercises((prev) =>
      prev.map((e, i) => (i === idx ? { ...e, done: !e.done } : e))
    );
  };

  const toggleSavedExercise = (session: GymSession, idx: number) => {
    const updated = (session.exercises as ExerciseItem[]).map((e, i) =>
      i === idx ? { ...e, done: !e.done } : e
    );
    updateMutation.mutate({ id: session.id, data: { exercises: updated } });
  };

  const sessions = sessionsData?.sessions ?? [];

  return (
    <div className="min-h-screen bg-background">
      <PageHeader />
      <main className="max-w-2xl mx-auto px-4 py-8 space-y-8">

        {/* Generator */}
        <div>
          <h2 className="text-xl font-bold text-foreground">Generate a Workout</h2>
          <p className="text-sm text-muted-foreground mt-1">Let AI build a personalised session for you</p>
        </div>

        <Card>
          <CardContent className="pt-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Focus Area</Label>
                <Select value={focusArea} onValueChange={setFocusArea}>
                  <SelectTrigger data-testid="select-focus-area">
                    <SelectValue placeholder="Select focus..." />
                  </SelectTrigger>
                  <SelectContent>
                    {FOCUS_AREAS.map((f) => (
                      <SelectItem key={f} value={f}>{f}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Intensity</Label>
                <Select value={intensity} onValueChange={setIntensity}>
                  <SelectTrigger data-testid="select-intensity">
                    <SelectValue placeholder="Select level..." />
                  </SelectTrigger>
                  <SelectContent>
                    {INTENSITY_LEVELS.map((l) => (
                      <SelectItem key={l} value={l}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Notes (optional)</Label>
              <Textarea
                placeholder="Any injuries or preferences..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                data-testid="input-notes"
              />
            </div>
            <Button
              onClick={handleGenerate}
              disabled={generateMutation.isPending || !focusArea || !intensity}
              className="w-full"
              data-testid="button-generate"
            >
              {generateMutation.isPending ? "Generating your plan..." : "Generate Session Plan"}
            </Button>
          </CardContent>
        </Card>

        {/* Generated plan */}
        {generatedPlan && (
          <div className="space-y-4">
            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="pt-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-foreground text-lg" data-testid="text-plan-title">{generatedPlan.title}</h3>
                    <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                      <span>{generatedPlan.duration}</span>
                      <span>·</span>
                      <span>{generatedPlan.estimated_calories}</span>
                    </div>
                  </div>
                  <Badge variant="outline">{focusArea}</Badge>
                </div>
                {generatedPlan.ai_tip && (
                  <p className="text-sm text-muted-foreground italic border-l-2 border-primary/40 pl-3">
                    {generatedPlan.ai_tip}
                  </p>
                )}
              </CardContent>
            </Card>

            <div className="space-y-2">
              {exercises.map((ex, idx) => (
                <div
                  key={idx}
                  data-testid={`exercise-${idx}`}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border transition-colors ${
                    ex.done ? "bg-emerald-500/5 border-emerald-500/20" : "bg-card border-border"
                  }`}
                >
                  <Checkbox
                    checked={ex.done}
                    onCheckedChange={() => toggleExercise(idx)}
                    data-testid={`checkbox-exercise-${idx}`}
                  />
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium text-sm ${ex.done ? "line-through text-muted-foreground" : "text-foreground"}`}>
                      {ex.name}
                    </p>
                    <p className="text-xs text-muted-foreground">{ex.sets} sets · {ex.reps} reps · {ex.rest} rest</p>
                  </div>
                  {ex.done && (
                    <Badge className="bg-emerald-500/10 text-emerald-700 border-emerald-500/20 text-[10px]">Done</Badge>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleSave}
                disabled={saveMutation.isPending}
                className="flex-1"
                data-testid="button-save-session"
              >
                {saveMutation.isPending ? "Saving..." : "Save Session"}
              </Button>
              <Button
                variant="outline"
                onClick={() => { setGeneratedPlan(null); setExercises([]); }}
                data-testid="button-discard"
              >
                Discard
              </Button>
            </div>
          </div>
        )}

        <Separator />

        {/* Session history */}
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Session History</h2>
          {sessionsLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="pt-4">
                    <Skeleton className="h-5 w-48 mb-2" />
                    <Skeleton className="h-4 w-32" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <p className="text-sm text-muted-foreground py-2">No sessions saved yet. Generate your first session above.</p>
          ) : (
            <div className="space-y-3">
              {sessions.map((session) => {
                const isExpanded = expandedSession === session.id;
                const sessionExercises = session.exercises as ExerciseItem[];
                return (
                  <Card key={session.id} data-testid={`card-session-${session.id}`}>
                    <CardContent className="pt-4 pb-4">
                      <button
                        className="w-full text-left"
                        onClick={() => setExpandedSession(isExpanded ? null : session.id)}
                        data-testid={`button-expand-session-${session.id}`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-foreground text-sm">{session.title}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {session.focus_area} · {session.intensity} · {session.session_date}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Badge variant="secondary" className="text-[10px]">
                              {session.completed_exercises}/{session.total_exercises}
                            </Badge>
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              className={`w-4 h-4 text-muted-foreground transition-transform ${isExpanded ? "rotate-180" : ""}`}
                            >
                              <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </div>
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="mt-4 space-y-2">
                          {session.ai_tip && (
                            <p className="text-xs text-muted-foreground italic border-l-2 border-primary/30 pl-2 mb-3">
                              {session.ai_tip}
                            </p>
                          )}
                          {sessionExercises.map((ex, idx) => (
                            <div
                              key={idx}
                              className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-sm ${
                                ex.done ? "bg-emerald-500/5 border-emerald-500/20" : "bg-background border-border"
                              }`}
                            >
                              <Checkbox
                                checked={ex.done}
                                onCheckedChange={() => toggleSavedExercise(session, idx)}
                                data-testid={`checkbox-saved-${session.id}-${idx}`}
                              />
                              <span className={`flex-1 ${ex.done ? "line-through text-muted-foreground" : "text-foreground"}`}>
                                {ex.name}
                              </span>
                              <span className="text-xs text-muted-foreground">{ex.sets}×{ex.reps}</span>
                            </div>
                          ))}
                          <div className="flex justify-end pt-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive hover:bg-destructive/10 text-xs"
                              onClick={() => deleteMutation.mutate({ id: session.id })}
                              disabled={deleteMutation.isPending}
                              data-testid={`button-delete-session-${session.id}`}
                            >
                              Delete session
                            </Button>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
