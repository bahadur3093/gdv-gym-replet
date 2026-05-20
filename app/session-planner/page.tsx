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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Dumbbell, Plus, Save, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

interface Exercise {
  name: string;
  sets: number;
  reps: string;
  rest: string;
  notes?: string;
}

interface WorkoutSession {
  id?: number;
  name: string;
  description?: string;
  exercises: Exercise[];
  durationMinutes?: number;
  difficulty?: string;
  createdAt?: string;
}

export default function SessionPlannerPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const api = useApi();
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [currentSession, setCurrentSession] = useState<WorkoutSession>({
    name: '',
    description: '',
    exercises: [],
    difficulty: 'beginner',
  });
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    loadSessions();
  }, [isAuthenticated]);

  const loadSessions = async () => {
    try {
      setLoading(true);
      const data = await api.getSessions();
      setSessions(data.sessions || []);
    } catch (error) {
      console.error('Failed to load sessions:', error);
      toast.error('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateWorkout = async () => {
    try {
      setGenerating(true);
      const data = await api.generateWorkout(currentSession.difficulty || 'beginner');
      setCurrentSession({
        ...data.workout,
        difficulty: currentSession.difficulty,
      });
      toast.success('Workout generated successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to generate workout');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveSession = async () => {
    if (!currentSession.name || currentSession.exercises.length === 0) {
      toast.error('Please provide a name and at least one exercise');
      return;
    }

    try {
      setSaving(true);
      await api.createSession(currentSession);
      toast.success('Session saved successfully!');
      await loadSessions();
      setCurrentSession({
        name: '',
        description: '',
        exercises: [],
        difficulty: 'beginner',
      });
    } catch (error: any) {
      toast.error(error.message || 'Failed to save session');
    } finally {
      setSaving(false);
    }
  };

  const loadSession = (session: WorkoutSession) => {
    setCurrentSession({
      name: session.name,
      description: session.description,
      exercises: session.exercises,
      durationMinutes: session.durationMinutes,
      difficulty: session.difficulty,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Session Planner</h1>
          <p className="text-muted-foreground">Create and manage your workout sessions</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Create/Edit Session */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Create Workout Session</CardTitle>
                <CardDescription>Generate AI-powered workouts or create your own</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="difficulty">Difficulty Level</Label>
                  <Select
                    value={currentSession.difficulty}
                    onValueChange={(value) =>
                      setCurrentSession({ ...currentSession, difficulty: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  className="w-full"
                  onClick={handleGenerateWorkout}
                  disabled={generating}
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  {generating ? 'Generating...' : 'Generate AI Workout'}
                </Button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">Or</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">Workout Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Upper Body Strength"
                    value={currentSession.name}
                    onChange={(e) =>
                      setCurrentSession({ ...currentSession, name: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your workout..."
                    value={currentSession.description}
                    onChange={(e) =>
                      setCurrentSession({ ...currentSession, description: e.target.value })
                    }
                    rows={3}
                  />
                </div>

                <Button
                  className="w-full"
                  variant="outline"
                  onClick={handleSaveSession}
                  disabled={saving || !currentSession.name || currentSession.exercises.length === 0}
                >
                  <Save className="mr-2 h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Session'}
                </Button>
              </CardContent>
            </Card>

            {/* Exercises List */}
            {currentSession.exercises.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Exercises ({currentSession.exercises.length})</CardTitle>
                  <CardDescription>
                    {currentSession.durationMinutes && `${currentSession.durationMinutes} minutes`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {currentSession.exercises.map((exercise, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">{exercise.name}</h4>
                        <div className="grid grid-cols-3 gap-2 text-sm text-muted-foreground">
                          <div>
                            <span className="font-medium">Sets:</span> {exercise.sets}
                          </div>
                          <div>
                            <span className="font-medium">Reps:</span> {exercise.reps}
                          </div>
                          <div>
                            <span className="font-medium">Rest:</span> {exercise.rest}
                          </div>
                        </div>
                        {exercise.notes && (
                          <p className="text-sm text-muted-foreground mt-2">{exercise.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Saved Sessions */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Saved Sessions ({sessions.length})</CardTitle>
                <CardDescription>Your workout library</CardDescription>
              </CardHeader>
              <CardContent>
                {sessions.length > 0 ? (
                  <div className="space-y-4">
                    {sessions.map((session) => (
                      <div
                        key={session.id}
                        className="p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                        onClick={() => loadSession(session)}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold">{session.name}</h4>
                          <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full">
                            {session.difficulty}
                          </span>
                        </div>
                        {session.description && (
                          <p className="text-sm text-muted-foreground mb-2">
                            {session.description}
                          </p>
                        )}
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>
                            <Dumbbell className="inline h-3 w-3 mr-1" />
                            {session.exercises.length} exercises
                          </span>
                          {session.durationMinutes && (
                            <span>{session.durationMinutes} min</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    No saved sessions yet. Generate or create your first workout!
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}