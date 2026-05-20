import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const user = requireAuth(request);

    // Check for active check-in
    const result = await query(
      'SELECT id, check_in_time, notes FROM gym_entries WHERE user_id = $1 AND check_out_time IS NULL',
      [user.userId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ isCheckedIn: false });
    }

    const entry = result.rows[0];

    return NextResponse.json({
      isCheckedIn: true,
      entry: {
        id: entry.id,
        checkInTime: entry.check_in_time,
        notes: entry.notes,
      },
    });
  } catch (error: any) {
    if (error.message === 'Authentication required') {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.error('Status check error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}