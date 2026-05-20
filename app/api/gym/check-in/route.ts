import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { query } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const user = requireAuth(request);
    const body = await request.json();
    const { notes } = body;

    // Check if user already has an active check-in
    const activeEntry = await query(
      'SELECT id FROM gym_entries WHERE user_id = $1 AND check_out_time IS NULL',
      [user.userId]
    );

    if (activeEntry.rows.length > 0) {
      return NextResponse.json(
        { error: 'You are already checked in' },
        { status: 400 }
      );
    }

    // Create new check-in entry
    const result = await query(
      `INSERT INTO gym_entries (user_id, check_in_time, notes)
       VALUES ($1, CURRENT_TIMESTAMP, $2)
       RETURNING id, user_id, check_in_time, notes`,
      [user.userId, notes || null]
    );

    const entry = result.rows[0];

    return NextResponse.json({
      id: entry.id,
      userId: entry.user_id,
      checkInTime: entry.check_in_time,
      notes: entry.notes,
    }, { status: 201 });
  } catch (error: any) {
    if (error.message === 'Authentication required') {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.error('Check-in error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}