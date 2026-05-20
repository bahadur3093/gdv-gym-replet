import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const user = requireAuth(request);
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'week'; // week, month, year, all

    let dateFilter = '';
    if (period === 'week') {
      dateFilter = "AND check_in_time >= CURRENT_DATE - INTERVAL '7 days'";
    } else if (period === 'month') {
      dateFilter = "AND check_in_time >= CURRENT_DATE - INTERVAL '30 days'";
    } else if (period === 'year') {
      dateFilter = "AND check_in_time >= CURRENT_DATE - INTERVAL '1 year'";
    }

    const result = await query(
      `SELECT id, user_id, check_in_time, check_out_time, duration_minutes, notes
       FROM gym_entries
       WHERE user_id = $1 ${dateFilter}
       ORDER BY check_in_time DESC
       LIMIT 100`,
      [user.userId]
    );

    const entries = result.rows.map(row => ({
      id: row.id,
      userId: row.user_id,
      checkInTime: row.check_in_time,
      checkOutTime: row.check_out_time,
      durationMinutes: row.duration_minutes,
      notes: row.notes,
    }));

    return NextResponse.json({ entries });
  } catch (error: any) {
    if (error.message === 'Authentication required') {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.error('Entries fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}