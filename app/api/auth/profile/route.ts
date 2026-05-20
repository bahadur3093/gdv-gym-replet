import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const user = requireAuth(request);

    const result = await query(
      'SELECT id, email, name, phone, membership_type, membership_start_date, membership_end_date, is_active FROM users WHERE id = $1',
      [user.userId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const userData = result.rows[0];

    return NextResponse.json({
      id: userData.id,
      email: userData.email,
      name: userData.name,
      phone: userData.phone,
      membershipType: userData.membership_type,
      membershipStartDate: userData.membership_start_date,
      membershipEndDate: userData.membership_end_date,
      isActive: userData.is_active,
    });
  } catch (error: any) {
    if (error.message === 'Authentication required') {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.error('Profile fetch error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}