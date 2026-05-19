import { useState } from "react";

const initialLog = [
  { id: 1, name: "Raj Mehta", villa: "V4", in: "06:12 AM", out: null, avatar: "RM" },
  { id: 2, name: "Priya Sharma", villa: "V11", in: "06:28 AM", out: "07:45 AM", avatar: "PS" },
  { id: 3, name: "Ankit Joshi", villa: "V19", in: "07:00 AM", out: "08:10 AM", avatar: "AJ" },
  { id: 4, name: "Meena Patel", villa: "V7", in: "07:30 AM", out: null, avatar: "MP" },
  { id: 5, name: "Suresh Kumar", villa: "V32", in: "08:05 AM", out: "09:15 AM", avatar: "SK" },
];

const avatarColors = [
  "bg-violet-500/30 text-violet-300",
  "bg-blue-500/30 text-blue-300",
  "bg-emerald-500/30 text-emerald-300",
  "bg-rose-500/30 text-rose-300",
  "bg-amber-500/30 text-amber-300",
];

function now(): string {
  const d = new Date();
  let h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}

export function GymTracker() {
  const [log, setLog] = useState(initialLog);
  const [checkingIn, setCheckingIn] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [inputVilla, setInputVilla] = useState("");
  const [inputName, setInputName] = useState("");
  const [tab, setTab] = useState<"active" | "history">("active");

  const activeCount = log.filter((e) => e.out === null).length;

  function handleCheckIn() {
    if (!inputName.trim() || !inputVilla.trim()) return;
    const initials = inputName.trim().split(" ").map((w) => w[0].toUpperCase()).join("").slice(0, 2);
    const entry = {
      id: Date.now(),
      name: inputName.trim(),
      villa: inputVilla.trim().toUpperCase(),
      in: now(),
      out: null,
      avatar: initials,
    };
    setLog([entry, ...log]);
    setInputName("");
    setInputVilla("");
    setShowModal(false);
  }

  function handleCheckOut(id: number) {
    setLog(log.map((e) => (e.id === id ? { ...e, out: now() } : e)));
  }

  const displayed = tab === "active" ? log.filter((e) => e.out === null) : log.filter((e) => e.out !== null);

  return (
    <div className="min-h-screen bg-[#0f172a] text-white font-sans flex flex-col relative">
      {/* Status bar */}
      <div className="flex items-center justify-between px-6 pt-4 pb-1 text-xs text-slate-400">
        <span>9:41</span>
        <span className="flex gap-1 items-center">
          <svg width="14" height="10" viewBox="0 0 14 10" fill="none"><rect x="0" y="3" width="2" height="7" rx="1" fill="#94a3b8"/><rect x="3" y="2" width="2" height="8" rx="1" fill="#94a3b8"/><rect x="6" y="1" width="2" height="9" rx="1" fill="#94a3b8"/><rect x="9" y="0" width="2" height="10" rx="1" fill="#94a3b8"/><rect x="12" y="0" width="2" height="10" rx="1" fill="#64748b"/></svg>
          <svg width="16" height="12" viewBox="0 0 16 12" fill="none"><rect x="0.5" y="0.5" width="13" height="11" rx="2" stroke="#94a3b8"/><rect x="2" y="2" width="8" height="8" rx="1" fill="#94a3b8"/><rect x="14" y="4" width="2" height="4" rx="1" fill="#94a3b8"/></svg>
        </span>
      </div>

      {/* Header */}
      <div className="px-6 pt-2 pb-4">
        <p className="text-xs text-violet-400 font-semibold tracking-widest uppercase">Green Palms Society</p>
        <div className="flex items-center justify-between mt-0.5">
          <h1 className="text-2xl font-bold text-white">Gym Tracker</h1>
          <span className="flex items-center gap-1.5 bg-emerald-500/20 border border-emerald-500/30 rounded-full px-3 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-emerald-400 font-semibold">Open</span>
          </span>
        </div>
      </div>

      {/* Stats Row */}
      <div className="mx-4 mb-4 grid grid-cols-3 gap-2">
        {[
          { label: "Inside Now", value: activeCount, color: "text-emerald-400" },
          { label: "Today Total", value: log.length, color: "text-violet-400" },
          { label: "Capacity", value: "20", color: "text-slate-300" },
        ].map((s) => (
          <div key={s.label} className="bg-slate-800/60 border border-slate-700/40 rounded-2xl p-3 text-center">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Occupancy Bar */}
      <div className="mx-4 mb-4">
        <div className="flex justify-between text-xs text-slate-400 mb-1.5">
          <span>Occupancy</span>
          <span>{activeCount}/20</span>
        </div>
        <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all"
            style={{ width: `${(activeCount / 20) * 100}%` }}
          />
        </div>
      </div>

      {/* Check In Button */}
      <div className="mx-4 mb-4">
        <button
          onClick={() => setShowModal(true)}
          className="w-full bg-violet-600 hover:bg-violet-500 active:scale-[0.98] transition-all rounded-2xl py-3.5 flex items-center justify-center gap-2 font-bold text-white text-sm shadow-lg shadow-violet-900/40"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="8" stroke="white" strokeWidth="1.5"/><path d="M9 6v6M6 9h6" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
          Check In
        </button>
      </div>

      {/* Tabs */}
      <div className="mx-4 mb-3 flex bg-slate-800/60 border border-slate-700/40 rounded-xl p-1">
        {(["active", "history"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg capitalize transition-all ${
              tab === t ? "bg-violet-600 text-white shadow" : "text-slate-400"
            }`}
          >
            {t === "active" ? `Active (${activeCount})` : "History"}
          </button>
        ))}
      </div>

      {/* Log List */}
      <div className="px-4 flex-1 overflow-auto pb-4">
        {displayed.length === 0 && (
          <div className="text-center py-10 text-slate-500 text-sm">No entries yet</div>
        )}
        <div className="flex flex-col gap-2">
          {displayed.map((entry, i) => (
            <div
              key={entry.id}
              className="flex items-center gap-3 bg-slate-800/50 border border-slate-700/40 rounded-xl px-4 py-3"
            >
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${avatarColors[i % avatarColors.length]}`}>
                {entry.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-white truncate">{entry.name}</p>
                  <span className="text-[10px] bg-slate-700/60 text-slate-300 px-1.5 py-0.5 rounded-full">{entry.villa}</span>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] text-emerald-400">IN {entry.in}</span>
                  {entry.out && <span className="text-[10px] text-slate-400">→ OUT {entry.out}</span>}
                </div>
              </div>
              {entry.out === null && (
                <button
                  onClick={() => handleCheckOut(entry.id)}
                  className="bg-rose-500/20 border border-rose-500/30 text-rose-400 text-[10px] font-bold px-2.5 py-1.5 rounded-lg active:scale-95 transition-all"
                >
                  Check Out
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Nav */}
      <div className="mx-4 mb-6 bg-slate-800/70 border border-slate-700/50 rounded-2xl flex items-center justify-around px-2 py-3">
        {[
          { label: "Home", active: false, icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M3 9.5L10 3l7 6.5V17a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" stroke="#64748b" strokeWidth="1.5"/><rect x="7" y="12" width="6" height="6" rx="1" stroke="#64748b" strokeWidth="1.5"/></svg> },
          { label: "Dues", active: false, icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><rect x="2" y="4" width="16" height="13" rx="2" stroke="#64748b" strokeWidth="1.5"/><path d="M10 9v4M8 11h4" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round"/></svg> },
          { label: "Gym", active: true, icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M3 10h2M15 10h2M5 10V7a1 1 0 011-1h1a1 1 0 011 1v6a1 1 0 01-1 1H6a1 1 0 01-1-1v-3zM12 10V7a1 1 0 011-1h1a1 1 0 011 1v6a1 1 0 01-1 1h-1a1 1 0 01-1-1v-3z" stroke="#8b5cf6" strokeWidth="1.5" strokeLinecap="round"/></svg> },
          { label: "Profile", active: false, icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="7" r="3" stroke="#64748b" strokeWidth="1.5"/><path d="M4 17c0-3.314 2.686-6 6-6s6 2.686 6 6" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round"/></svg> },
        ].map((item) => (
          <button key={item.label} className="flex flex-col items-center gap-1 px-3">
            {item.icon}
            <span className={`text-[10px] font-medium ${item.active ? "text-violet-400" : "text-slate-500"}`}>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Check In Modal */}
      {showModal && (
        <div className="absolute inset-0 bg-black/70 flex items-end" onClick={() => setShowModal(false)}>
          <div className="w-full bg-slate-900 border-t border-slate-700/60 rounded-t-3xl p-6" onClick={(e) => e.stopPropagation()}>
            <div className="w-10 h-1 bg-slate-600 rounded-full mx-auto mb-5" />
            <h2 className="text-lg font-bold text-white mb-4">Gym Check In</h2>
            <div className="flex flex-col gap-3 mb-5">
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Full Name</label>
                <input
                  value={inputName}
                  onChange={(e) => setInputName(e.target.value)}
                  placeholder="e.g. Raj Mehta"
                  className="w-full bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 mb-1 block">Villa Number</label>
                <input
                  value={inputVilla}
                  onChange={(e) => setInputVilla(e.target.value)}
                  placeholder="e.g. V4 or 4"
                  className="w-full bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
                />
              </div>
            </div>
            <button
              onClick={handleCheckIn}
              className="w-full bg-violet-600 hover:bg-violet-500 active:scale-[0.98] transition-all rounded-2xl py-3.5 font-bold text-white text-sm"
            >
              Confirm Check In
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
