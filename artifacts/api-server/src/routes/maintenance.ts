import { Router } from "express";
import { pool } from "../lib/db.js";
import { requireAuth, type AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/maintenance", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await pool.query("SELECT villa_number FROM users WHERE id=$1", [req.userId]);
    if (user.rows.length === 0) return res.status(404).json({ error: "User not found." });
    const villa = user.rows[0].villa_number;
    const result = await pool.query(
      "SELECT * FROM maintenance_payments WHERE villa_number=$1 ORDER BY month DESC",
      [villa]
    );
    return res.json({ payments: result.rows, villa_number: villa });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.post("/maintenance/pay", requireAuth, async (req: AuthRequest, res) => {
  const { month } = req.body;
  if (!month) return res.status(400).json({ error: "month is required." });
  try {
    const user = await pool.query("SELECT villa_number FROM users WHERE id=$1", [req.userId]);
    if (user.rows.length === 0) return res.status(404).json({ error: "User not found." });
    const villa = user.rows[0].villa_number;

    const existing = await pool.query(
      "SELECT id, status FROM maintenance_payments WHERE villa_number=$1 AND month=$2",
      [villa, month]
    );

    let result;
    if (existing.rows.length > 0) {
      result = await pool.query(
        "UPDATE maintenance_payments SET status='paid', paid_at=NOW() WHERE id=$1 RETURNING *",
        [existing.rows[0].id]
      );
    } else {
      result = await pool.query(
        "INSERT INTO maintenance_payments (user_id, villa_number, month, amount, status, paid_at) VALUES ($1,$2,$3,1200,'paid',NOW()) RETURNING *",
        [req.userId, villa, month]
      );
    }
    return res.json({ payment: result.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
