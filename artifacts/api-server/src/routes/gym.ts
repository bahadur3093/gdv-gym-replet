import { Router } from "express";
import { pool } from "../lib/db.js";
import { requireAuth, type AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.post("/gym/checkin", requireAuth, async (req: AuthRequest, res) => {
  const { name, villa_number } = req.body;
  if (!name || !villa_number) return res.status(400).json({ error: "name and villa_number required." });
  try {
    const result = await pool.query(
      "INSERT INTO gym_entries (user_id, name, villa_number) VALUES ($1,$2,$3) RETURNING *",
      [req.userId, name, villa_number]
    );
    return res.status(201).json({ entry: result.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.post("/gym/checkout/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const result = await pool.query(
      "UPDATE gym_entries SET checked_out_at=NOW() WHERE id=$1 RETURNING *",
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Entry not found." });
    return res.json({ entry: result.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.get("/gym/today", async (_req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM gym_entries WHERE date=CURRENT_DATE ORDER BY checked_in_at DESC"
    );
    return res.json({ entries: result.rows });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
