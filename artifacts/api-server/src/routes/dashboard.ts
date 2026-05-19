import { Router } from "express";
import { pool } from "../lib/db.js";
import { requireAuth, type AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/dashboard/stats", requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId;

    const [
      totalSessionsResult,
      weekSessionsResult,
      todayGymResult,
      maintenanceResult,
      lastSessionResult,
    ] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM gym_sessions WHERE user_id=$1", [userId]),
      pool.query(
        "SELECT COUNT(*) FROM gym_sessions WHERE user_id=$1 AND session_date >= DATE_TRUNC('week', CURRENT_DATE)",
        [userId]
      ),
      pool.query("SELECT COUNT(*) FROM gym_entries WHERE date=CURRENT_DATE", []),
      pool.query(
        `SELECT villa_number FROM users WHERE id=$1`,
        [userId]
      ),
      pool.query(
        "SELECT * FROM gym_sessions WHERE user_id=$1 ORDER BY session_date DESC, created_at DESC LIMIT 1",
        [userId]
      ),
    ]);

    const villaNumber = maintenanceResult.rows[0]?.villa_number || "";
    const currentMonth = new Date().toISOString().slice(0, 7);

    const [currentMonthResult, paidMonthsResult, totalMonthsResult] = await Promise.all([
      pool.query(
        "SELECT status FROM maintenance_payments WHERE villa_number=$1 AND month=$2",
        [villaNumber, currentMonth]
      ),
      pool.query(
        "SELECT COUNT(*) FROM maintenance_payments WHERE villa_number=$1 AND status='paid'",
        [villaNumber]
      ),
      pool.query(
        "SELECT COUNT(*) FROM maintenance_payments WHERE villa_number=$1",
        [villaNumber]
      ),
    ]);

    const currentMonthStatus = currentMonthResult.rows[0]?.status ?? "unpaid";
    const lastSession = lastSessionResult.rows[0] ?? null;

    return res.json({
      total_sessions: parseInt(totalSessionsResult.rows[0].count, 10),
      sessions_this_week: parseInt(weekSessionsResult.rows[0].count, 10),
      gym_visits_today: parseInt(todayGymResult.rows[0].count, 10),
      current_month_maintenance_status: currentMonthStatus,
      maintenance_paid_months: parseInt(paidMonthsResult.rows[0].count, 10),
      maintenance_total_months: parseInt(totalMonthsResult.rows[0].count, 10),
      last_session: lastSession,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
