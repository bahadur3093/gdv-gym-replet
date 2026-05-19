import { Router } from "express";
import { pool } from "../lib/db.js";
import { requireAuth, type AuthRequest } from "../middlewares/auth.js";
import OpenAI from "openai";

const router = Router();

const openai = new OpenAI({
  baseURL: process.env["AI_INTEGRATIONS_OPENAI_BASE_URL"],
  apiKey: process.env["AI_INTEGRATIONS_OPENAI_API_KEY"],
});

router.post("/sessions/generate", requireAuth, async (req: AuthRequest, res) => {
  const { focus_area, intensity, notes } = req.body;
  if (!focus_area || !intensity) {
    return res.status(400).json({ error: "focus_area and intensity are required." });
  }
  try {
    const prompt = `You are a professional gym trainer creating a personalised workout session for a villa society member.

Focus Area: ${focus_area}
Intensity Level: ${intensity}
Member Notes: ${notes || "None"}

Generate a structured workout session as JSON with this exact format:
{
  "title": "session title",
  "duration": "X min",
  "estimated_calories": "~XXX kcal",
  "ai_tip": "one motivating tip for this session",
  "exercises": [
    { "name": "Exercise Name", "sets": "3", "reps": "12", "rest": "60s" }
  ]
}

Rules:
- Light intensity: 3–4 exercises, 20–35 min
- Moderate intensity: 4–6 exercises, 35–50 min  
- Intense intensity: 5–7 exercises, 50–70 min
- Keep exercise names concise
- Rest should be appropriate for the intensity
- Return only valid JSON, no markdown`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });

    const text = completion.choices[0]?.message?.content || "";
    const clean = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const plan = JSON.parse(clean);

    return res.json({ plan });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.post("/sessions", requireAuth, async (req: AuthRequest, res) => {
  const { title, focus_area, intensity, duration, estimated_calories, ai_tip, exercises, notes, session_date } = req.body;
  if (!title || !focus_area || !intensity || !exercises) {
    return res.status(400).json({ error: "title, focus_area, intensity, exercises are required." });
  }
  try {
    const total = exercises.length;
    const completed = exercises.filter((e: any) => e.done).length;
    const result = await pool.query(
      `INSERT INTO gym_sessions
        (user_id, title, focus_area, intensity, duration, estimated_calories, ai_tip, exercises, notes, completed_exercises, total_exercises, session_date)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       RETURNING *`,
      [
        req.userId, title, focus_area, intensity, duration, estimated_calories,
        ai_tip, JSON.stringify(exercises), notes || null, completed, total,
        session_date || new Date().toISOString().slice(0, 10),
      ]
    );
    return res.status(201).json({ session: result.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.get("/sessions", requireAuth, async (req: AuthRequest, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM gym_sessions WHERE user_id=$1 ORDER BY session_date DESC, created_at DESC LIMIT 50",
      [req.userId]
    );
    return res.json({ sessions: result.rows });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.get("/sessions/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM gym_sessions WHERE id=$1 AND user_id=$2",
      [req.params.id, req.userId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Session not found." });
    return res.json({ session: result.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.patch("/sessions/:id", requireAuth, async (req: AuthRequest, res) => {
  const { exercises, notes, status } = req.body;
  try {
    const existing = await pool.query(
      "SELECT * FROM gym_sessions WHERE id=$1 AND user_id=$2",
      [req.params.id, req.userId]
    );
    if (existing.rows.length === 0) return res.status(404).json({ error: "Session not found." });

    const current = existing.rows[0];
    const newExercises = exercises !== undefined ? exercises : current.exercises;
    const newNotes = notes !== undefined ? notes : current.notes;
    const newStatus = status !== undefined ? status : current.status;
    const completed = newExercises.filter((e: any) => e.done).length;

    const result = await pool.query(
      `UPDATE gym_sessions SET exercises=$1, notes=$2, status=$3,
       completed_exercises=$4, total_exercises=$5, updated_at=NOW()
       WHERE id=$6 AND user_id=$7 RETURNING *`,
      [JSON.stringify(newExercises), newNotes, newStatus, completed, newExercises.length, req.params.id, req.userId]
    );
    return res.json({ session: result.rows[0] });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete("/sessions/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    await pool.query("DELETE FROM gym_sessions WHERE id=$1 AND user_id=$2", [req.params.id, req.userId]);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
