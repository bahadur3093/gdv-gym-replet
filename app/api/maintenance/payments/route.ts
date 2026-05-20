import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const user = requireAuth(request);

    const result = await query(
      `SELECT id, amount, payment_date, payment_month, payment_method, status, notes
       FROM maintenance_payments
       WHERE user_id = $1
       ORDER BY payment_date DESC
       LIMIT 50`,
      [user.userId]
    );

    const payments = result.rows.map(row => ({
      id: row.id,
      amount: parseFloat(row.amount),
      paymentDate: row.payment_date,
      paymentMonth: row.payment_month,
      paymentMethod: row.payment_method,
      status: row.status,
      notes: row.notes,
    }));

    return NextResponse.json({ payments });
  } catch (error: any) {
    if (error.message === 'Authentication required') {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.error('Payments fetch error:', error);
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
    const { amount, paymentMonth, paymentMethod, notes } = body;

    if (!amount || !paymentMonth) {
      return NextResponse.json(
        { error: 'Amount and payment month are required' },
        { status: 400 }
      );
    }

    // Check if payment already exists for this month
    const existing = await query(
      'SELECT id FROM maintenance_payments WHERE user_id = $1 AND payment_month = $2',
      [user.userId, paymentMonth]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        { error: 'Payment already recorded for this month' },
        { status: 409 }
      );
    }

    const result = await query(
      `INSERT INTO maintenance_payments (user_id, amount, payment_date, payment_month, payment_method, notes)
       VALUES ($1, $2, CURRENT_TIMESTAMP, $3, $4, $5)
       RETURNING id, amount, payment_date, payment_month, payment_method, status, notes`,
      [user.userId, amount, paymentMonth, paymentMethod || 'cash', notes || null]
    );

    const payment = result.rows[0];

    return NextResponse.json({
      id: payment.id,
      amount: parseFloat(payment.amount),
      paymentDate: payment.payment_date,
      paymentMonth: payment.payment_month,
      paymentMethod: payment.payment_method,
      status: payment.status,
      notes: payment.notes,
    }, { status: 201 });
  } catch (error: any) {
    if (error.message === 'Authentication required') {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.error('Payment creation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}