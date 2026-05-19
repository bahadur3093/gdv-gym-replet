import { useState } from "react";

const months = [
  { month: "April 2025", amount: 1200, status: "paid", date: "Apr 3, 2025" },
  { month: "March 2025", amount: 1200, status: "paid", date: "Mar 5, 2025" },
  { month: "February 2025", amount: 1200, status: "paid", date: "Feb 2, 2025" },
  { month: "January 2025", amount: 1200, status: "paid", date: "Jan 7, 2025" },
];

const current = {
  month: "May 2025",
  amount: 1200,
  dueDate: "May 31, 2025",
  status: "pending" as "pending" | "paid",
};

export function MaintenanceView() {
  const [paid, setPaid] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  function handlePay() {
    setPaid(true);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 2500);
  }

  return (
    <div className="min-h-screen bg-[#0f172a] text-white font-sans flex flex-col">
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
        <div className="flex items-center justify-between mb-1">
          <div>
            <p className="text-xs text-emerald-400 font-semibold tracking-widest uppercase">Green Palms Society</p>
            <h1 className="text-2xl font-bold text-white mt-0.5">Maintenance</h1>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
            <span className="text-emerald-400 text-sm font-bold">V4</span>
          </div>
        </div>
        <p className="text-slate-400 text-xs mt-1">Villa 4 · Raj Mehta</p>
      </div>

      {/* Current Month Card */}
      <div className="mx-4 mb-4">
        <div className={`rounded-2xl p-5 ${paid ? "bg-gradient-to-br from-emerald-600/30 to-emerald-900/30 border border-emerald-500/30" : "bg-gradient-to-br from-amber-600/20 to-orange-900/20 border border-amber-500/30"}`}>
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider font-medium mb-1">Current Month</p>
              <p className="text-lg font-bold text-white">{current.month}</p>
            </div>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${paid ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-amber-500/20 text-amber-400 border border-amber-500/30"}`}>
              {paid ? "Paid" : "Pending"}
            </span>
          </div>

          <div className="flex items-end justify-between">
            <div>
              <p className="text-3xl font-bold text-white">₹{current.amount.toLocaleString()}</p>
              {!paid && (
                <p className="text-xs text-slate-400 mt-1">Due by {current.dueDate}</p>
              )}
              {paid && (
                <p className="text-xs text-emerald-400 mt-1">Paid on May 12, 2025</p>
              )}
            </div>
            {!paid && (
              <button
                onClick={handlePay}
                className="bg-amber-500 hover:bg-amber-400 active:scale-95 transition-all text-black font-bold text-sm px-4 py-2.5 rounded-xl"
              >
                Pay Now
              </button>
            )}
            {paid && (
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M4 10l4 4 8-8" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Success Toast */}
      {showSuccess && (
        <div className="mx-4 mb-3 bg-emerald-600/90 border border-emerald-400/30 rounded-xl px-4 py-3 flex items-center gap-3 animate-bounce">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="9" fill="#34d399"/><path d="M5 9l3 3 5-5" stroke="white" strokeWidth="2" strokeLinecap="round"/></svg>
          <p className="text-sm text-white font-medium">Payment successful! ₹1,200 paid.</p>
        </div>
      )}

      {/* Summary Row */}
      <div className="mx-4 mb-5 grid grid-cols-3 gap-2">
        {[
          { label: "Annual Due", value: "₹14,400" },
          { label: "Paid", value: "₹4,800" },
          { label: "Balance", value: "₹9,600" },
        ].map((item) => (
          <div key={item.label} className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-3 text-center">
            <p className="text-xs text-slate-400 mb-1">{item.label}</p>
            <p className="text-sm font-bold text-white">{item.value}</p>
          </div>
        ))}
      </div>

      {/* Payment History */}
      <div className="px-4 flex-1">
        <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold mb-3">Payment History</p>
        <div className="flex flex-col gap-2">
          {months.map((m) => (
            <div
              key={m.month}
              className="flex items-center justify-between bg-slate-800/50 border border-slate-700/40 rounded-xl px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 7l3 3 5-5" stroke="#34d399" strokeWidth="1.8" strokeLinecap="round"/></svg>
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{m.month}</p>
                  <p className="text-xs text-slate-400">{m.date}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-white">₹{m.amount.toLocaleString()}</p>
                <p className="text-xs text-emerald-400">Paid</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Nav */}
      <div className="mt-4 mx-4 mb-6 bg-slate-800/70 border border-slate-700/50 rounded-2xl flex items-center justify-around px-2 py-3">
        {[
          { label: "Home", active: false, icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M3 9.5L10 3l7 6.5V17a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" stroke="#64748b" strokeWidth="1.5"/><rect x="7" y="12" width="6" height="6" rx="1" stroke="#64748b" strokeWidth="1.5"/></svg> },
          { label: "Dues", active: true, icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><rect x="2" y="4" width="16" height="13" rx="2" stroke="#10b981" strokeWidth="1.5"/><path d="M6 4V3a1 1 0 011-1h6a1 1 0 011 1v1" stroke="#10b981" strokeWidth="1.5"/><path d="M10 9v4M8 11h4" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round"/></svg> },
          { label: "Gym", active: false, icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M3 10h2M15 10h2M5 10V7a1 1 0 011-1h1a1 1 0 011 1v6a1 1 0 01-1 1H6a1 1 0 01-1-1v-3zM12 10V7a1 1 0 011-1h1a1 1 0 011 1v6a1 1 0 01-1 1h-1a1 1 0 01-1-1v-3z" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round"/></svg> },
          { label: "Profile", active: false, icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="7" r="3" stroke="#64748b" strokeWidth="1.5"/><path d="M4 17c0-3.314 2.686-6 6-6s6 2.686 6 6" stroke="#64748b" strokeWidth="1.5" strokeLinecap="round"/></svg> },
        ].map((item) => (
          <button key={item.label} className="flex flex-col items-center gap-1 px-3">
            {item.icon}
            <span className={`text-[10px] font-medium ${item.active ? "text-emerald-400" : "text-slate-500"}`}>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
