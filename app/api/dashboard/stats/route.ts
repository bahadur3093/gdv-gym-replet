import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const user = requireAuth(request);

    // Get total visits
    const visitsResult = await query(
      'SELECT COUNT(*) as count FROM gym_entries WHERE user_id = $1 AND check_out_time IS NOT NULL',
      [user.userId]
    );

    // Get visits this month
    const monthVisitsResult = await query(
      `SELECT COUNT(*) as count FROM gym_entries 
       WHERE user_id = $1 
       AND check_out_time IS NOT NULL
       AND check_in_time >= DATE_TRUNC('month', CURRENT_DATE)`,
      [user.userId]
    );

    // Get total workout time (in minutes)
    const workoutTimeResult = await query(
      'SELECT COALESCE(SUM(duration_minutes), 0) as total FROM gym_entries WHERE user_id = $1',
      [user.userId]
    );

    // Get average workout duration
    const avgDurationResult = await query(
      'SELECT COALESCE(AVG(duration_minutes), 0) as avg FROM gym_entries WHERE user_id = $1 AND duration_minutes IS NOT NULL',
      [user.userId]
    );

    // Get recent entries for chart data
    const recentEntriesResult = await query(
      `SELECT DATE(check_in_time) as date, COUNT(*) as visits, COALESCE(AVG(duration_minutes), 0) as avg_duration
       FROM gym_entries
       WHERE user_id = $1 AND check_in_time >= CURRENT_DATE - INTERVAL '30 days'
       GROUP BY DATE(check_in_time)
       ORDER BY date DESC`,
      [user.userId]
    );

    // Get workout sessions count
    const sessionsResult = await query(
      'SELECT COUNT(*) as count FROM workout_sessions WHERE user_id = $1',
      [user.userId]
    );

    // Check current check-in status
    const statusResult = await query(
      'SELECT id FROM gym_entries WHERE user_id = $1 AND check_out_time IS NULL',
      [user.userId]
    );

    return NextResponse.json({
      totalVisits: parseInt(visitsResult.rows[0].count),
      monthVisits: parseInt(monthVisitsResult.rows[0].count),
      totalWorkoutTime: parseInt(workoutTimeResult.rows[0].total),
      averageDuration: Math.round(parseFloat(avgDurationResult.rows[0].avg)),
      totalSessions: parseInt(sessionsResult.rows[0].count),
      isCheckedIn: statusResult.rows.length > 0,
      recentActivity: recentEntriesResult.rows.map(row => ({
        date: row.date,
        visits: parseInt(row.visits),
        avgDuration: Math.round(parseFloat(row.avg_duration)),
      })),
    });
  } catch (error: any) {
    if (error.message === 'Authentication required') {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.error('Dashboard stats error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}