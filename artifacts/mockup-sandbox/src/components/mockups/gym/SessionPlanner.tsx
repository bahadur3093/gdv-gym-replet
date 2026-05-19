import { useState } from "react";

type FocusArea = "Full Body" | "Upper Body" | "Lower Body" | "Core" | "Cardio" | "Arms";
type Intensity = "Light" | "Moderate" | "Intense";
type Exercise = { name: string; sets: string; reps: string; rest: string; done: boolean };
type Session = { title: string; duration: string; calories: string; exercises: Exercise[]; tip: string };

const focusAreas: FocusArea[] = ["Full Body", "Upper Body", "Lower Body", "Core", "Cardio", "Arms"];
const intensities: Intensity[] = ["Light", "Moderate", "Intense"];

const sessions: Record<FocusArea, Record<Intensity, Session>> = {
  "Full Body": {
    Light:    { title: "Easy Full Body", duration: "30 min", calories: "~180 kcal", tip: "Great for active recovery days.", exercises: [{ name: "Bodyweight Squats", sets: "3", reps: "12", rest: "45s", done: false },{ name: "Push-ups", sets: "3", reps: "8", rest: "45s", done: false },{ name: "Plank Hold", sets: "3", reps: "20s", rest: "30s", done: false },{ name: "Glute Bridges", sets: "3", reps: "15", rest: "30s", done: false }] },
    Moderate: { title: "Balanced Full Body", duration: "45 min", calories: "~320 kcal", tip: "Aim for controlled reps with good form.", exercises: [{ name: "Goblet Squats", sets: "4", reps: "12", rest: "60s", done: false },{ name: "Dumbbell Row", sets: "4", reps: "10", rest: "60s", done: false },{ name: "Lunges", sets: "3", reps: "10 each", rest: "45s", done: false },{ name: "Shoulder Press", sets: "3", reps: "10", rest: "60s", done: false },{ name: "Dead Bug", sets: "3", reps: "8 each", rest: "30s", done: false }] },
    Intense:  { title: "Full Body Blast", duration: "60 min", calories: "~520 kcal", tip: "Push hard — rest when needed.", exercises: [{ name: "Barbell Squat", sets: "5", reps: "6", rest: "90s", done: false },{ name: "Deadlift", sets: "4", reps: "6", rest: "90s", done: false },{ name: "Bench Press", sets: "4", reps: "8", rest: "75s", done: false },{ name: "Pull-ups", sets: "4", reps: "Max", rest: "90s", done: false },{ name: "Kettlebell Swing", sets: "4", reps: "15", rest: "60s", done: false }] },
  },
  "Upper Body": {
    Light:    { title: "Upper Body Warm-up", duration: "25 min", calories: "~140 kcal", tip: "Focus on shoulder mobility.", exercises: [{ name: "Wall Push-ups", sets: "3", reps: "12", rest: "30s", done: false },{ name: "Band Pull-apart", sets: "3", reps: "15", rest: "30s", done: false },{ name: "Arm Circles", sets: "2", reps: "20", rest: "20s", done: false }] },
    Moderate: { title: "Upper Body Build", duration: "40 min", calories: "~270 kcal", tip: "Squeeze the muscle at the top.", exercises: [{ name: "Dumbbell Press", sets: "4", reps: "10", rest: "60s", done: false },{ name: "Bent-over Row", sets: "4", reps: "10", rest: "60s", done: false },{ name: "Lateral Raise", sets: "3", reps: "12", rest: "45s", done: false },{ name: "Bicep Curl", sets: "3", reps: "12", rest: "45s", done: false }] },
    Intense:  { title: "Upper Body Power", duration: "55 min", calories: "~420 kcal", tip: "Go heavy with a spotter if possible.", exercises: [{ name: "Barbell Bench Press", sets: "5", reps: "5", rest: "120s", done: false },{ name: "Weighted Pull-ups", sets: "4", reps: "6", rest: "90s", done: false },{ name: "Arnold Press", sets: "4", reps: "8", rest: "75s", done: false },{ name: "Tricep Dips", sets: "4", reps: "12", rest: "60s", done: false }] },
  },
  "Lower Body": {
    Light:    { title: "Lower Body Ease", duration: "30 min", calories: "~190 kcal", tip: "Perfect for post-run recovery.", exercises: [{ name: "Step-ups", sets: "3", reps: "10", rest: "45s", done: false },{ name: "Calf Raises", sets: "3", reps: "20", rest: "30s", done: false },{ name: "Side Leg Raise", sets: "3", reps: "15", rest: "30s", done: false }] },
    Moderate: { title: "Leg Day Classic", duration: "45 min", calories: "~360 kcal", tip: "Drive through your heels.", exercises: [{ name: "Dumbbell Squat", sets: "4", reps: "12", rest: "60s", done: false },{ name: "Romanian Deadlift", sets: "4", reps: "10", rest: "60s", done: false },{ name: "Leg Press", sets: "3", reps: "15", rest: "60s", done: false },{ name: "Hamstring Curl", sets: "3", reps: "12", rest: "45s", done: false }] },
    Intense:  { title: "Leg Day Destroyer", duration: "60 min", calories: "~580 kcal", tip: "Your legs will thank you tomorrow.", exercises: [{ name: "Back Squat", sets: "5", reps: "5", rest: "120s", done: false },{ name: "Stiff-leg Deadlift", sets: "4", reps: "8", rest: "90s", done: false },{ name: "Hack Squat", sets: "4", reps: "10", rest: "75s", done: false },{ name: "Walking Lunges", sets: "3", reps: "20m", rest: "60s", done: false }] },
  },
  "Core": {
    Light:    { title: "Core Activation", duration: "20 min", calories: "~100 kcal", tip: "Breathe out on each rep.", exercises: [{ name: "Dead Bug", sets: "3", reps: "8 each", rest: "30s", done: false },{ name: "Bird Dog", sets: "3", reps: "8 each", rest: "30s", done: false },{ name: "Plank", sets: "3", reps: "20s", rest: "20s", done: false }] },
    Moderate: { title: "Core Strength", duration: "30 min", calories: "~180 kcal", tip: "Keep the lower back flat.", exercises: [{ name: "Hanging Knee Raise", sets: "3", reps: "12", rest: "45s", done: false },{ name: "Ab Wheel Rollout", sets: "3", reps: "10", rest: "45s", done: false },{ name: "Russian Twist", sets: "3", reps: "20", rest: "30s", done: false },{ name: "Side Plank", sets: "3", reps: "25s each", rest: "30s", done: false }] },
    Intense:  { title: "Core Crusher", duration: "40 min", calories: "~280 kcal", tip: "Quality over speed always.", exercises: [{ name: "Dragon Flag", sets: "4", reps: "6", rest: "60s", done: false },{ name: "Hanging Leg Raise", sets: "4", reps: "12", rest: "60s", done: false },{ name: "Cable Crunch", sets: "4", reps: "15", rest: "45s", done: false },{ name: "L-sit Hold", sets: "3", reps: "10s", rest: "45s", done: false }] },
  },
  "Cardio": {
    Light:    { title: "Easy Cardio", duration: "20 min", calories: "~150 kcal", tip: "Comfortable talking pace.", exercises: [{ name: "Brisk Walk / Treadmill", sets: "1", reps: "20 min", rest: "-", done: false },{ name: "Jumping Jacks", sets: "2", reps: "30", rest: "30s", done: false }] },
    Moderate: { title: "Cardio Burn", duration: "35 min", calories: "~320 kcal", tip: "Keep heart rate at 130–150 bpm.", exercises: [{ name: "Rowing Machine", sets: "1", reps: "10 min", rest: "2 min", done: false },{ name: "Jump Rope", sets: "4", reps: "2 min", rest: "60s", done: false },{ name: "Box Step-ups", sets: "3", reps: "30s", rest: "30s", done: false }] },
    Intense:  { title: "HIIT Cardio", duration: "30 min", calories: "~450 kcal", tip: "Go all-out on work intervals.", exercises: [{ name: "Sprint Intervals", sets: "8", reps: "30s on/30s off", rest: "2 min", done: false },{ name: "Burpees", sets: "4", reps: "15", rest: "60s", done: false },{ name: "Mountain Climbers", sets: "4", reps: "40s", rest: "20s", done: false }] },
  },
  "Arms": {
    Light:    { title: "Arm Tone", duration: "25 min", calories: "~120 kcal", tip: "Light weight, higher reps.", exercises: [{ name: "Hammer Curl", sets: "3", reps: "15", rest: "30s", done: false },{ name: "Overhead Tricep Ext.", sets: "3", reps: "15", rest: "30s", done: false },{ name: "Wrist Curl", sets: "2", reps: "20", rest: "20s", done: false }] },
    Moderate: { title: "Arm Builder", duration: "35 min", calories: "~200 kcal", tip: "Full range of motion.", exercises: [{ name: "Barbell Curl", sets: "4", reps: "10", rest: "60s", done: false },{ name: "Skull Crushers", sets: "4", reps: "10", rest: "60s", done: false },{ name: "Concentration Curl", sets: "3", reps: "12", rest: "45s", done: false },{ name: "Tricep Pushdown", sets: "3", reps: "12", rest: "45s", done: false }] },
    Intense:  { title: "Arm Annihilator", duration: "45 min", calories: "~300 kcal", tip: "Superset for the pump.", exercises: [{ name: "EZ Bar Curl", sets: "5", reps: "8", rest: "60s", done: false },{ name: "Close-grip Bench", sets: "5", reps: "8", rest: "60s", done: false },{ name: "Preacher Curl", sets: "4", reps: "10", rest: "60s", done: false },{ name: "Dip Machine", sets: "4", reps: "12", rest: "60s", done: false }] },
  },
};

const focusColors: Record<FocusArea, string> = {
  "Full Body": "bg-violet-500/20 text-violet-300 border-violet-500/30",
  "Upper Body": "bg-blue-500/20 text-blue-300 border-blue-500/30",
  "Lower Body": "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  "Core": "bg-amber-500/20 text-amber-300 border-amber-500/30",
  "Cardio": "bg-rose-500/20 text-rose-300 border-rose-500/30",
  "Arms": "bg-sky-500/20 text-sky-300 border-sky-500/30",
};
const intensityColors: Record<Intensity, string> = {
  Light: "bg-emerald-600 text-white",
  Moderate: "bg-amber-500 text-black",
  Intense: "bg-rose-600 text-white",
};

export function SessionPlanner() {
  const [focus, setFocus] = useState<FocusArea | null>(null);
  const [intensity, setIntensity] = useState<Intensity | null>(null);
  const [generating, setGenerating] = useState(false);
  const [session, setSession] = useState<(Session & { exercises: Exercise[] }) | null>(null);
  const [saved, setSaved] = useState(false);

  function generate() {
    if (!focus || !intensity) return;
    setGenerating(true);
    setSession(null);
    setSaved(false);
    setTimeout(() => {
      const s = sessions[focus][intensity];
      setSession({ ...s, exercises: s.exercises.map((e) => ({ ...e, done: false })) });
      setGenerating(false);
    }, 1800);
  }

  function toggleExercise(i: number) {
    if (!session) return;
    setSession({
      ...session,
      exercises: session.exercises.map((e, idx) => idx === i ? { ...e, done: !e.done } : e),
    });
  }

  function saveSession() {
    setSaved(true);
  }

  const doneCount = session?.exercises.filter((e) => e.done).length ?? 0;
  const total = session?.exercises.length ?? 0;

  return (
    <div className="min-h-screen bg-[#0f172a] text-white font-sans flex flex-col">
      {/* Status bar */}
      <div className="flex items-center justify-between px-6 pt-4 pb-1 text-xs text-slate-400">
        <span>9:41</span>
        <span className="flex gap-1 items-center">
          <svg width="14" height="10" viewBox="0 0 14 10" fill="none"><rect x="0" y="3" width="2" height="7" rx="1" fill="#94a3b8"/><rect x="3" y="2" width="2" height="8" rx="1" fill="#94a3b8"/><rect x="6" y="1" width="2" height="9" rx="1" fill="#94a3b8"/><rect x="9" y="0" width="2" height="10" rx="1" fill="#94a3b8"/></svg>
          <svg width="16" height="12" viewBox="0 0 16 12" fill="none"><rect x="0.5" y="0.5" width="13" height="11" rx="2" stroke="#94a3b8"/><rect x="2" y="2" width="8" height="8" rx="1" fill="#94a3b8"/><rect x="14" y="4" width="2" height="4" rx="1" fill="#94a3b8"/></svg>
        </span>
      </div>

      {/* Header */}
      <div className="px-6 pt-2 pb-3">
        <p className="text-xs text-violet-400 font-semibold tracking-widest uppercase">AI-Powered</p>
        <h1 className="text-2xl font-bold text-white mt-0.5">Session Planner</h1>
        <p className="text-slate-400 text-xs mt-1">Personalised for today's goals</p>
      </div>

      <div className="px-4 flex flex-col gap-4 flex-1 pb-6 overflow-auto">
        {/* Focus Area */}
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-2 px-1">Area of Focus</p>
          <div className="grid grid-cols-3 gap-2">
            {focusAreas.map((f) => (
              <button
                key={f}
                onClick={() => { setFocus(f); setSession(null); setSaved(false); }}
                className={`py-2.5 rounded-xl text-xs font-semibold border transition-all active:scale-95 ${
                  focus === f ? focusColors[f] + " border-current" : "bg-slate-800/50 border-slate-700/40 text-slate-400"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Intensity */}
        <div>
          <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-2 px-1">How do you feel today?</p>
          <div className="flex gap-2">
            {intensities.map((lvl) => (
              <button
                key={lvl}
                onClick={() => { setIntensity(lvl); setSession(null); setSaved(false); }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all active:scale-95 ${
                  intensity === lvl ? intensityColors[lvl] : "bg-slate-800/50 border border-slate-700/40 text-slate-400"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <button
          onClick={generate}
          disabled={!focus || !intensity || generating}
          className="w-full bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400 disabled:opacity-40 active:scale-[0.98] transition-all rounded-2xl py-4 font-bold text-white text-sm flex items-center justify-center gap-2 shadow-lg shadow-violet-900/40"
        >
          {generating ? (
            <>
              <svg className="animate-spin" width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6" stroke="white" strokeWidth="2" strokeDasharray="28" strokeDashoffset="8"/></svg>
              AI is planning your session…
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.42 1.42M11.54 11.54l1.41 1.41M3.05 12.95l1.42-1.41M11.54 4.46l1.41-1.41" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
              Generate My Session
            </>
          )}
        </button>

        {/* Session Card */}
        {session && (
          <div className="flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Session Header */}
            <div className="bg-slate-800/60 border border-slate-700/40 rounded-2xl p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-xs text-violet-400 font-semibold uppercase tracking-wider mb-0.5">Today's Plan</p>
                  <h2 className="text-lg font-bold text-white">{session.title}</h2>
                </div>
                <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${intensityColors[intensity!]}`}>{intensity}</span>
              </div>
              <div className="flex gap-4 mb-3">
                <div className="flex items-center gap-1.5">
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><circle cx="6.5" cy="6.5" r="5.5" stroke="#94a3b8" strokeWidth="1.2"/><path d="M6.5 4v3l2 1" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round"/></svg>
                  <span className="text-xs text-slate-400">{session.duration}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.5 2C4 2 2 4 2 6.5S4 11 6.5 11 11 9 11 6.5 9 2 6.5 2z" stroke="#f59e0b" strokeWidth="1.2"/><path d="M6.5 5v3" stroke="#f59e0b" strokeWidth="1.2" strokeLinecap="round"/></svg>
                  <span className="text-xs text-slate-400">{session.calories}</span>
                </div>
              </div>
              <div className="bg-violet-500/10 border border-violet-500/20 rounded-xl px-3 py-2">
                <p className="text-xs text-violet-300 italic">💡 {session.tip}</p>
              </div>
            </div>

            {/* Progress */}
            {total > 0 && (
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1.5 px-1">
                  <span>Progress</span>
                  <span>{doneCount}/{total} done</span>
                </div>
                <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-violet-500 to-emerald-400 rounded-full transition-all duration-500"
                    style={{ width: `${(doneCount / total) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Exercises */}
            <div className="flex flex-col gap-2">
              {session.exercises.map((ex, i) => (
                <button
                  key={i}
                  onClick={() => toggleExercise(i)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 border transition-all active:scale-[0.99] text-left ${
                    ex.done
                      ? "bg-emerald-500/10 border-emerald-500/30"
                      : "bg-slate-800/50 border-slate-700/40"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                    ex.done ? "bg-emerald-500 border-emerald-500" : "border-slate-600"
                  }`}>
                    {ex.done && <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5l2.5 2.5 3.5-4" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold ${ex.done ? "text-emerald-300 line-through" : "text-white"}`}>{ex.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{ex.sets} sets · {ex.reps} reps · Rest {ex.rest}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Save */}
            <button
              onClick={saveSession}
              className={`w-full rounded-2xl py-3.5 font-bold text-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${
                saved
                  ? "bg-emerald-600/30 border border-emerald-500/40 text-emerald-400"
                  : "bg-slate-700/60 border border-slate-600/40 text-slate-200 hover:bg-slate-700"
              }`}
            >
              {saved ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8l4 4 6-6" stroke="#34d399" strokeWidth="2" strokeLinecap="round"/></svg>
                  Session Saved!
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 13h12M8 3v7M5 7l3 3 3-3" stroke="white" strokeWidth="1.5" strokeLinecap="round"/></svg>
                  Save Session to Log
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
