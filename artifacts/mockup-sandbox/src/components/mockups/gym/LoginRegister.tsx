import { useState } from "react";

type Tab = "login" | "register";

export function LoginRegister() {
  const [tab, setTab] = useState<Tab>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [villa, setVilla] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  function handleSubmit() {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setDone(true);
    }, 1400);
  }

  if (done) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex flex-col items-center justify-center gap-4 px-6">
        <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center mb-2">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none"><path d="M6 14l6 6 10-10" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </div>
        <p className="text-white text-xl font-bold">{tab === "login" ? "Welcome back!" : "Account Created!"}</p>
        <p className="text-slate-400 text-sm text-center">Redirecting to your dashboard…</p>
      </div>
    );
  }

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

      {/* Logo / Hero */}
      <div className="flex flex-col items-center pt-10 pb-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-violet-900 flex items-center justify-center mb-4 shadow-xl shadow-violet-900/50">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <path d="M4 16h4M24 16h4M8 16V11a2 2 0 012-2h2a2 2 0 012 2v10a2 2 0 01-2 2h-2a2 2 0 01-2-2v-5zM20 16V11a2 2 0 012-2h2a2 2 0 012 2v10a2 2 0 01-2 2h-2a2 2 0 01-2-2v-5z" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-white">Green Palms Gym</h1>
        <p className="text-slate-400 text-sm mt-1">Society Fitness Management</p>
      </div>

      {/* Tab Switcher */}
      <div className="mx-6 mb-6 flex bg-slate-800/60 border border-slate-700/40 rounded-2xl p-1">
        {(["login", "register"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setDone(false); }}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-xl capitalize transition-all ${
              tab === t ? "bg-violet-600 text-white shadow" : "text-slate-400"
            }`}
          >
            {t === "login" ? "Sign In" : "Register"}
          </button>
        ))}
      </div>

      {/* Form */}
      <div className="px-6 flex flex-col gap-4 flex-1">
        {tab === "register" && (
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block font-medium">Full Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Raj Mehta"
              className="w-full bg-slate-800/80 border border-slate-600/60 rounded-xl px-4 py-3.5 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-violet-500 transition-colors"
            />
          </div>
        )}

        {tab === "register" && (
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block font-medium">Villa Number</label>
            <input
              value={villa}
              onChange={(e) => setVilla(e.target.value)}
              placeholder="e.g. V4"
              className="w-full bg-slate-800/80 border border-slate-600/60 rounded-xl px-4 py-3.5 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-violet-500 transition-colors"
            />
          </div>
        )}

        <div>
          <label className="text-xs text-slate-400 mb-1.5 block font-medium">Email Address</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            type="email"
            className="w-full bg-slate-800/80 border border-slate-600/60 rounded-xl px-4 py-3.5 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-violet-500 transition-colors"
          />
        </div>

        <div>
          <label className="text-xs text-slate-400 mb-1.5 block font-medium">Password</label>
          <div className="relative">
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              type={showPass ? "text" : "password"}
              className="w-full bg-slate-800/80 border border-slate-600/60 rounded-xl px-4 py-3.5 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-violet-500 transition-colors pr-12"
            />
            <button
              onClick={() => setShowPass(!showPass)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
            >
              {showPass ? (
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M1 9s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5z" stroke="#94a3b8" strokeWidth="1.5"/><circle cx="9" cy="9" r="2.5" stroke="#94a3b8" strokeWidth="1.5"/><path d="M2 2l14 14" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round"/></svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M1 9s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5z" stroke="#94a3b8" strokeWidth="1.5"/><circle cx="9" cy="9" r="2.5" stroke="#94a3b8" strokeWidth="1.5"/></svg>
              )}
            </button>
          </div>
        </div>

        {tab === "login" && (
          <div className="flex justify-end -mt-2">
            <button className="text-xs text-violet-400 font-medium">Forgot password?</button>
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-violet-600 hover:bg-violet-500 active:scale-[0.98] disabled:opacity-60 transition-all rounded-2xl py-4 font-bold text-white text-sm mt-2 flex items-center justify-center gap-2 shadow-lg shadow-violet-900/40"
        >
          {loading ? (
            <svg className="animate-spin" width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7" stroke="white" strokeWidth="2" strokeDasharray="32" strokeDashoffset="10"/></svg>
          ) : null}
          {tab === "login" ? "Sign In" : "Create Account"}
        </button>

        <div className="flex items-center gap-3 my-1">
          <div className="flex-1 h-px bg-slate-700" />
          <span className="text-xs text-slate-500">or continue with</span>
          <div className="flex-1 h-px bg-slate-700" />
        </div>

        <button className="w-full bg-slate-800/60 border border-slate-700/40 rounded-2xl py-3.5 flex items-center justify-center gap-3 text-sm font-medium text-slate-300 active:scale-[0.98] transition-all">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M17.64 9.2a10.341 10.341 0 00-.164-1.841H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/><path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/><path d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/><path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/></svg>
          Sign in with Google
        </button>
      </div>

      <p className="text-center text-xs text-slate-500 py-6 px-6">
        {tab === "login" ? "Don't have an account? " : "Already registered? "}
        <button onClick={() => setTab(tab === "login" ? "register" : "login")} className="text-violet-400 font-semibold">
          {tab === "login" ? "Register" : "Sign In"}
        </button>
      </p>
    </div>
  );
}
