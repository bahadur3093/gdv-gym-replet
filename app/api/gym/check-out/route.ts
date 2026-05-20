import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { query } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const user = requireAuth(request);

    // Find active check-in entry
    const activeEntry = await query(
      'SELECT id, check_in_time FROM gym_entries WHERE user_id = $1 AND check_out_time IS NULL',
      [user.userId]
    );

    if (activeEntry.rows.length === 0) {
      return NextResponse.json(
        { error: 'No active check-in found' },
        { status: 400 }
      );
    }

    const entry = activeEntry.rows[0];
    const checkInTime = new Date(entry.check_in_time);
    const checkOutTime = new Date();
    const durationMinutes = Math.floor((checkOutTime.getTime() - checkInTime.getTime()) / (1000 * 60));

    // Update entry with check-out time and duration
    const result = await query(
      `UPDATE gym_entries 
       SET check_out_time = CURRENT_TIMESTAMP, duration_minutes = $1
       WHERE id = $2
       RETURNING id, user_id, check_in_time, check_out_time, duration_minutes, notes`,
      [durationMinutes, entry.id]
    );

    const updatedEntry = result.rows[0];

    return NextResponse.json({
      id: updatedEntry.id,
      userId: updatedEntry.user_id,
      checkInTime: updatedEntry.check_in_time,
      checkOutTime: updatedEntry.check_out_time,
      durationMinutes: updatedEntry.duration_minutes,
      notes: updatedEntry.notes,
    });
  } catch (error: any) {
    if (error.message === 'Authentication required') {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.error('Check-out error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}