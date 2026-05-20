import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';

interface Exercise {
  name: string;
  sets: number;
  reps: string;
  rest: string;
  notes?: string;
}

interface WorkoutPlan {
  name: string;
  description: string;
  exercises: Exercise[];
  durationMinutes: number;
  difficulty: string;
}

const workoutTemplates: Record<string, WorkoutPlan[]> = {
  beginner: [
    {
      name: 'Full Body Starter',
      description: 'A comprehensive full-body workout perfect for beginners',
      difficulty: 'beginner',
      durationMinutes: 45,
      exercises: [
        { name: 'Bodyweight Squats', sets: 3, reps: '10-12', rest: '60s', notes: 'Focus on form' },
        { name: 'Push-ups (modified if needed)', sets: 3, reps: '8-10', rest: '60s' },
        { name: 'Dumbbell Rows', sets: 3, reps: '10-12', rest: '60s' },
        { name: 'Plank', sets: 3, reps: '20-30s', rest: '45s' },
        { name: 'Walking Lunges', sets: 2, reps: '10 each leg', rest: '60s' },
      ],
    },
    {
      name: 'Cardio & Core',
      description: 'Light cardio combined with core strengthening',
      difficulty: 'beginner',
      durationMinutes: 30,
      exercises: [
        { name: 'Treadmill Walk', sets: 1, reps: '10 min', rest: '0s', notes: 'Moderate pace' },
        { name: 'Bicycle Crunches', sets: 3, reps: '15', rest: '45s' },
        { name: 'Dead Bug', sets: 3, reps: '10 each side', rest: '45s' },
        { name: 'Mountain Climbers', sets: 3, reps: '20', rest: '60s' },
        { name: 'Stationary Bike', sets: 1, reps: '10 min', rest: '0s', notes: 'Cool down' },
      ],
    },
  ],
  intermediate: [
    {
      name: 'Upper Body Power',
      description: 'Intense upper body workout for muscle building',
      difficulty: 'intermediate',
      durationMinutes: 60,
      exercises: [
        { name: 'Bench Press', sets: 4, reps: '8-10', rest: '90s' },
        { name: 'Pull-ups', sets: 4, reps: '6-8', rest: '90s' },
        { name: 'Overhead Press', sets: 3, reps: '10-12', rest: '75s' },
        { name: 'Dumbbell Curls', sets: 3, reps: '12-15', rest: '60s' },
        { name: 'Tricep Dips', sets: 3, reps: '10-12', rest: '60s' },
        { name: 'Face Pulls', sets: 3, reps: '15', rest: '60s' },
      ],
    },
    {
      name: 'Lower Body Strength',
      description: 'Build powerful legs and glutes',
      difficulty: 'intermediate',
      durationMinutes: 55,
      exercises: [
        { name: 'Barbell Squats', sets: 4, reps: '8-10', rest: '120s' },
        { name: 'Romanian Deadlifts', sets: 4, reps: '10-12', rest: '90s' },
        { name: 'Leg Press', sets: 3, reps: '12-15', rest: '75s' },
        { name: 'Walking Lunges', sets: 3, reps: '12 each leg', rest: '60s' },
        { name: 'Leg Curls', sets: 3, reps: '12-15', rest: '60s' },
        { name: 'Calf Raises', sets: 4, reps: '15-20', rest: '45s' },
      ],
    },
  ],
  advanced: [
    {
      name: 'HIIT Circuit',
      description: 'High-intensity interval training for maximum fat burn',
      difficulty: 'advanced',
      durationMinutes: 45,
      exercises: [
        { name: 'Burpees', sets: 4, reps: '15', rest: '30s' },
        { name: 'Box Jumps', sets: 4, reps: '12', rest: '30s' },
        { name: 'Kettlebell Swings', sets: 4, reps: '20', rest: '30s' },
        { name: 'Battle Ropes', sets: 4, reps: '30s', rest: '30s' },
        { name: 'Medicine Ball Slams', sets: 4, reps: '15', rest: '30s' },
        { name: 'Sprint Intervals', sets: 5, reps: '30s', rest: '60s', notes: 'Max effort' },
      ],
    },
    {
      name: 'Powerlifting Focus',
      description: 'Advanced strength training with compound movements',
      difficulty: 'advanced',
      durationMinutes: 75,
      exercises: [
        { name: 'Deadlifts', sets: 5, reps: '5', rest: '180s', notes: 'Heavy weight' },
        { name: 'Bench Press', sets: 5, reps: '5', rest: '180s' },
        { name: 'Barbell Squats', sets: 5, reps: '5', rest: '180s' },
        { name: 'Overhead Press', sets: 4, reps: '6-8', rest: '120s' },
        { name: 'Barbell Rows', sets: 4, reps: '6-8', rest: '120s' },
      ],
    },
  ],
};

export async function POST(request: NextRequest) {
  try {
    const user = requireAuth(request);
    const body = await request.json();
    const { difficulty, focus } = body;

    const level = difficulty?.toLowerCase() || 'beginner';
    
    if (!workoutTemplates[level]) {
      return NextResponse.json(
        { error: 'Invalid difficulty level. Choose: beginner, intermediate, or advanced' },
        { status: 400 }
      );
    }

    // Get random workout from the difficulty level
    const templates = workoutTemplates[level];
    const randomIndex = Math.floor(Math.random() * templates.length);
    const workout = templates[randomIndex];

    return NextResponse.json({
      workout,
      message: 'Workout plan generated successfully',
    });
  } catch (error: any) {
    if (error.message === 'Authentication required') {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.error('Workout generation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}