import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const user = requireAuth(request);

    const result = await query(
      `SELECT id, name, description, exercises, duration_minutes, difficulty, created_at
       FROM workout_sessions
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [user.userId]
    );

    const sessions = result.rows.map(row => ({
      id: row.id,
      name: row.name,
      description: row.description,
      exercises: row.exercises,
      durationMinutes: row.duration_minutes,
      difficulty: row.difficulty,
      createdAt: row.created_at,
    }));

    return NextResponse.json({ sessions });
  } catch (error: any) {
    if (error.message === 'Authentication required') {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.error('Sessions fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = requireAuth(request);
    const body = await request.json();
    const { name, description, exercises, durationMinutes, difficulty } = body;

    if (!name || !exercises || !Array.isArray(exercises)) {
      return NextResponse.json(
        { error: 'Name and exercises array are required' },
        { status: 400 }
      );
    }

    const result = await query(
      `INSERT INTO workout_sessions (user_id, name, description, exercises, duration_minutes, difficulty)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, description, exercises, duration_minutes, difficulty, created_at`,
      [
        user.userId,
        name,
        description || null,
        JSON.stringify(exercises),
        durationMinutes || null,
        difficulty || 'medium',
      ]
    );

    const session = result.rows[0];

    return NextResponse.json({
      id: session.id,
      name: session.name,
      description: session.description,
      exercises: session.exercises,
      durationMinutes: session.duration_minutes,
      difficulty: session.difficulty,
      createdAt: session.created_at,
    }, { status: 201 });
  } catch (error: any) {
    if (error.message === 'Authentication required') {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.error('Session creation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}