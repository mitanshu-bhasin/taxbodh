"use client";

import { useAuth } from "@/context/AuthContext";
import {
  signInWithGoogle,
  signUpWithEmail,
  signInWithEmail,
  resendVerificationEmail,
  resetPassword,
  signOutUser,
  reloadCurrentUser,
} from "@/lib/auth";
import { useState, useRef, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { db } from "@/lib/firebase";
import { doc, setDoc, collection, addDoc, serverTimestamp, getDocs, query, orderBy } from "firebase/firestore";
import { Copy, AlertTriangle, RefreshCw, Volume2, MoreVertical, ShieldCheck, Zap, Info, CreditCard, ExternalLink, Trophy, BarChart2 } from "lucide-react";
import { updateProfile } from "firebase/auth";

// ════════════════════════════════════════════════════════════════════════════
// TaxBodh.com — Main Application 
// ════════════════════════════════════════════════════════════════════════════

const WHATSAPP_LINK =
  "https://wa.me/918076108584?text=Hi%20TaxBodh,%20I%20want%20to%20buy%20more%20credits.";

const GUEST_FREE_LIMIT = 1;

function useTheme() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("taxbodh-theme");
    if (saved === "dark") {
      document.documentElement.classList.add("dark");
      setTimeout(() => setDark(true), 0);
    }
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("taxbodh-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("taxbodh-theme", "light");
    }
  };

  return { dark, toggle };
}

function friendlyError(code) {
  const map = {
    "auth/email-already-in-use": "This email is already registered. Please sign in.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/user-not-found": "No account found with this email.",
    "auth/wrong-password": "Incorrect password. Try again or reset it.",
    "auth/invalid-credential": "Invalid email or password. Please try again.",
    "auth/too-many-requests": "Too many attempts. Please wait and try again.",
    "auth/popup-closed-by-user": "Sign-in popup was closed. Please try again.",
  };
  return map[code] || "Something went wrong. Please try again.";
}

function ThemeToggle({ dark, toggle }) {
  return (
    <button
      onClick={toggle}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="w-9 h-9 rounded-xl flex items-center justify-center text-lg transition-all duration-300 cursor-pointer shrink-0"
      style={{
        background: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)",
        color: dark ? "#FBBF24" : "#475569",
        border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"}`,
      }}
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
}

function SettingsModal({ dark, onClose, user, initialSettings, onSettingsUpdated }) {
  const [name, setName] = useState(initialSettings?.name || "");
  const [dob, setDob] = useState(initialSettings?.dob || "");
  const [customInstruction, setCustomInstruction] = useState(initialSettings?.customInstruction || "");
  const [usePastChatSummary, setUsePastChatSummary] = useState(initialSettings?.usePastChatSummary !== false);
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(initialSettings?.leaderboardOptIn || false);
  const [photoUrl, setPhotoUrl] = useState(user?.photoURL || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    
    try {
      if (photoUrl !== user.photoURL) {
        await updateProfile(user, { photoURL: photoUrl });
      }
    } catch (err) {
      console.error("Failed to update profile picture", err);
    }

    const newSettings = { name, dob, customInstruction, usePastChatSummary, leaderboardOptIn };
    try {
      await setDoc(doc(db, "users", user.uid), { settings: newSettings }, { merge: true });
      onSettingsUpdated(newSettings);
      onClose();
    } catch (e) {
      alert("Failed to save settings.");
    }
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: dark ? "rgba(0,0,0,0.7)" : "rgba(0,0,0,0.4)", backdropFilter: "blur(8px)" }}>
      <div
        className="relative rounded-2xl p-8 w-full max-w-md"
        style={{
          background: dark ? "#111111" : "#FFFFFF",
          border: `1px solid ${dark ? "#333333" : "#E2E8F0"}`,
          boxShadow: dark ? "0 0 0 1px #333, 0 25px 50px -12px rgba(0,0,0,0.5)" : "0 25px 50px -12px rgba(0,0,0,0.15)",
          animation: "fadeInUp 0.3s ease",
          color: dark ? "white" : "black"
        }}
      >
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors text-slate-400 hover:bg-black/10">✕</button>
        <h2 className="text-xl font-bold mb-5 flex items-center gap-2">⚙️ Personalize TaxBodh</h2>
        
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5 opacity-60">Display Name</label>
            <input type="text" value={name} onChange={e=>setName(e.target.value)} placeholder="Your Name" className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all focus:ring-2 focus:ring-emerald-500/20" style={{ background: dark ? "#1a1a1a" : "#F8FAFC", border: `1px solid ${dark ? "#333" : "#E2E8F0"}` }} />
          </div>
          <div className="flex items-center gap-4 py-2">
            <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-emerald-500/20 shrink-0 flex items-center justify-center bg-slate-100 dark:bg-slate-800">
               {photoUrl ? <img src={photoUrl} alt="" className="w-full h-full object-cover" /> : <span className="text-xl font-bold text-slate-400">?</span>}
            </div>
            <div className="flex-1">
              <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5 opacity-60">Profile Picture URL</label>
              <input type="url" value={photoUrl} onChange={e=>setPhotoUrl(e.target.value)} placeholder="https://example.com/avatar.jpg" className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all focus:ring-2 focus:ring-emerald-500/20" style={{ background: dark ? "#1a1a1a" : "#F8FAFC", border: `1px solid ${dark ? "#333" : "#E2E8F0"}` }} />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5 opacity-60">Date of Birth</label>
            <input type="date" value={dob} onChange={e=>setDob(e.target.value)} className="w-full px-4 py-2.5 rounded-xl text-sm outline-none transition-all focus:ring-2 focus:ring-emerald-500/20" style={{ background: dark ? "#1a1a1a" : "#F8FAFC", border: `1px solid ${dark ? "#333" : "#E2E8F0"}` }} />
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5 opacity-60">Custom Instructions for AI</label>
            <textarea value={customInstruction} onChange={e=>setCustomInstruction(e.target.value)} rows="3" placeholder="E.g., I am a freelancer in IT sector..." className="w-full px-4 py-2.5 rounded-xl text-sm outline-none resize-none transition-all focus:ring-2 focus:ring-emerald-500/20" style={{ background: dark ? "#1a1a1a" : "#F8FAFC", border: `1px solid ${dark ? "#333" : "#E2E8F0"}` }} />
          </div>
          <label className="flex items-start gap-3 cursor-pointer pt-1 group">
            <input type="checkbox" checked={usePastChatSummary} onChange={e=>setUsePastChatSummary(e.target.checked)} className="mt-1 accent-emerald-500" />
            <span className="text-[11px] opacity-70 group-hover:opacity-100 transition-opacity leading-tight">Enable Memory: Let AI read summaries of your past chats to provide better personalized context.</span>
          </label>
          <label className="flex items-start gap-3 cursor-pointer pt-1 group">
            <input type="checkbox" checked={leaderboardOptIn} onChange={e=>setLeaderboardOptIn(e.target.checked)} className="mt-1 accent-amber-500" />
            <span className="text-[11px] opacity-70 group-hover:opacity-100 transition-opacity leading-tight">Enable Leaderboard: Show my profile in the public ranking.</span>
          </label>
          <button type="submit" disabled={saving} className="w-full py-3.5 mt-2 rounded-xl font-bold bg-black text-white dark:bg-white dark:text-black text-sm shadow-xl cursor-pointer disabled:opacity-50 transition-transform active:scale-95">
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </form>
      </div>
    </div>
  )
}

function LeaderboardModal({ dark, onClose }) {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLead = async () => {
      try {
        const snap = await getDocs(collection(db, "users"));
        const allUsers = [];
        snap.forEach(doc => {
          const d = doc.data();
          if (d.settings?.leaderboardOptIn) {
            allUsers.push({ 
              id: doc.id, 
              name: d.settings?.name || d.email?.split("@")[0] || "User", 
              photo: d.photoURL || null, 
              spent: d.creditsSpent || 0 
            });
          }
        });
        allUsers.sort((a,b) => b.spent - a.spent);
        setLeaders(allUsers.slice(0, 10));
      } catch (err) {
        console.error("Leaderboard fetch error:", err);
      }
      setLoading(false);
    };
    fetchLead();
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: dark ? "rgba(0,0,0,0.8)" : "rgba(0,0,0,0.4)", backdropFilter: "blur(12px)" }}>
      <div className="relative rounded-3xl p-8 w-full max-w-lg overflow-hidden" style={{ background: dark ? "#0a0a0a" : "#FFFFFF", border: `1px solid ${dark ? "#333333" : "#E2E8F0"}`, color: dark ? "white" : "black", animation: "fadeInUp 0.3s ease" }}>
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors text-slate-400 hover:bg-black/10">✕</button>
        
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500"><Trophy size={22}/></div>
            <div>
              <h2 className="text-xl font-black tracking-tight">Top Taxpayers</h2>
              <p className="text-[10px] opacity-50 tracking-widest font-bold uppercase">Weekly Leaderboard</p>
            </div>
          </div>
        </div>

        <div className="space-y-3 mb-6 max-h-[40vh] overflow-y-auto custom-scrollbar pr-2">
          {loading ? <div className="text-center py-4 text-sm opacity-50">Loading ranks...</div> : leaders.length > 0 ? leaders.map((l, i) => (
            <div key={i} className="flex items-center gap-4 p-3 rounded-2xl border relative overflow-hidden" style={{ borderColor: i === 0 ? "#F59E0B" : i === 1 ? "#94A3B8" : i === 2 ? "#B45309" : (dark ? "#222" : "#E2E8F0"), background: dark ? "#111" : "#FAFAFA" }}>
              <div className="text-xl font-black tabular-nums min-w-[24px] text-center" style={{ color: i === 0 ? "#F59E0B" : i === 1 ? "#94A3B8" : i === 2 ? "#B45309" : (dark ? "white" : "black") }}>#{i+1}</div>
              <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-200 shrink-0 border border-slate-300 dark:border-slate-700">
                {l.photo ? <img src={l.photo} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xs font-bold text-slate-500 bg-slate-200">{l.name[0].toUpperCase()}</div>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold truncate text-sm">{l.name}</p>
                <p className="text-[10px] opacity-60">Credits Used: {l.spent}</p>
              </div>
              {i < 3 && (
                <div className="px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-wider tabular-nums" style={{ background: i === 0 ? "rgba(245,158,11,0.1)" : "rgba(16,185,129,0.1)", color: i === 0 ? "#F59E0B" : "#10B981" }}>
                  +{i === 0 ? 20 : i === 1 ? 10 : 5} Bonus
                </div>
              )}
            </div>
          )) : <div className="text-center py-4 text-sm opacity-50">No users opted in yet.</div>}
        </div>

        <div className="p-4 rounded-xl border bg-emerald-500/5 border-emerald-500/20 text-center">
          <p className="text-[11px] leading-relaxed text-emerald-600 dark:text-emerald-400 font-medium">
            🥇 Weekly Rewards: Rank 1 (+20), Rank 2 (+10), Rank 3 (+5).<br/>
            🗓️ All users receive <strong>100 Credits</strong> on the 1st of every month!
          </p>
        </div>
      </div>
    </div>
  );
}

function PricingModal({ dark, onClose }) {
  const plans = [
    { title: "Standard Query", credits: 5, icon: "💬", desc: "Basic AI tax consultation." },
    { title: "Smart Reasoning", credits: 25, icon: "🧠", desc: "Complex tax analysis & logic." },
    { title: "Visual Intelligence", credits: 40, icon: "🗺️", desc: "AI generated tax visualizations." },
    { title: "Document Review", credits: 15, icon: "📎", desc: "Process and chat with PDFs/Images." },
    { title: "Web Search", credits: "Free", icon: "🌐", desc: "Browse latest laws live on web." },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: dark ? "rgba(0,0,0,0.8)" : "rgba(0,0,0,0.4)", backdropFilter: "blur(12px)" }}>
      <div className="relative rounded-2xl p-8 w-full max-w-lg overflow-hidden" style={{ background: dark ? "#000000" : "#FFFFFF", border: `1px solid ${dark ? "#333333" : "#E2E8F0"}`, color: dark ? "white" : "black", animation: "fadeInUp 0.3s ease" }}>
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors text-slate-400 hover:bg-black/10">✕</button>
        
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500"><Zap size={22}/></div>
          <div>
            <h2 className="text-xl font-bold tracking-tight">System Pricing</h2>
            <p className="text-xs opacity-50">How your credits are consumed effectively</p>
          </div>
        </div>

        <div className="space-y-3">
          {plans.map((p, i) => (
            <div key={i} className="flex items-center gap-4 p-3 rounded-xl border transition-colors hover:bg-black/5 dark:hover:bg-white/5" style={{ borderColor: dark ? "#222" : "#F1F5F9" }}>
              <div className="text-xl">{p.icon}</div>
              <div className="flex-1">
                <p className="text-sm font-bold">{p.title}</p>
                <p className="text-[10px] opacity-60 tracking-tight">{p.desc}</p>
              </div>
              <div className="text-sm font-black text-amber-500 tabular-nums">
                {typeof p.credits === "number" ? `⚡${p.credits}` : p.credits}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 p-4 rounded-xl border bg-emerald-500/5 border-emerald-500/20">
          <p className="text-[11px] leading-relaxed opacity-80">
            <strong className="text-emerald-500">Pro Tip:</strong> Using multiple modes (e.g., Think + Visual) correctly calculates the cumulative cost. BRIEF responses use standard models while DEEP responses provide maximum detail.
          </p>
        </div>
      </div>
    </div>
  );
}

function BuyCreditsModal({ dark, onClose, user }) {
  const [credits, setCredits] = useState(100);
  const [paymentMode, setPaymentMode] = useState("UPI");
  const price = (credits * 0.5 * 1.4).toFixed(2); // Example pricing with 40% profit logic mentioned by user

  const buyNow = () => {
    const text = `Hi TaxBodh, I want to buy ${credits} credits.\n\nDetails:\nName: ${user?.displayName || "N/A"}\nEmail: ${user?.email || "N/A"}\nUID: ${user?.uid}\nAmount to Pay: ₹${price}\nPayment Mode: ${paymentMode}`;
    const url = `https://wa.me/918076108584?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: dark ? "rgba(0,0,0,0.8)" : "rgba(0,0,0,0.4)", backdropFilter: "blur(12px)" }}>
      <div className="relative rounded-2xl p-8 w-full max-w-md overflow-hidden" style={{ background: dark ? "#000" : "#FFF", border: `1px solid ${dark ? "#333" : "#E2E8F0"}`, color: dark ? "white" : "black", animation: "fadeInUp 0.3s ease" }}>
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors text-slate-400 hover:bg-black/10">✕</button>
        
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500"><CreditCard size={22}/></div>
          <div>
            <h2 className="text-xl font-black tracking-tight uppercase italic">Refill Credits</h2>
            <p className="text-[10px] opacity-50 tracking-widest font-bold">INSTANT ACTIVATION VIA WHATSAPP</p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest mb-3 opacity-60">Number of Credits</label>
            <div className="flex items-center gap-4">
              <input type="range" min="50" max="5000" step="50" value={credits} onChange={e=>setCredits(parseInt(e.target.value))} className="flex-1 accent-emerald-500" />
              <div className="text-xl font-black tabular-nums w-20 text-right">⚡{credits}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5 opacity-60">Price</label>
              <div className="text-2xl font-black tracking-tight">₹{price}</div>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest mb-1.5 opacity-60">Payment Mode</label>
              <select value={paymentMode} onChange={e=>setPaymentMode(e.target.value)} className="w-full bg-slate-100 dark:bg-white/5 border-none outline-none rounded-lg px-2 py-1 text-sm font-bold">
                <option value="UPI">UPI / Google Pay</option>
                <option value="Card">Credit/Debit Card</option>
                <option value="NetBanking">Net Banking</option>
              </select>
            </div>
          </div>

          <button onClick={buyNow} className="w-full py-4 rounded-xl font-black text-white bg-emerald-500 hover:bg-emerald-600 shadow-xl shadow-emerald-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3 uppercase tracking-tighter cursor-pointer">
             Proceed to Payment <Zap size={18} fill="currentColor"/>
          </button>
          
          <p className="text-[9px] text-center opacity-40 uppercase font-black tracking-widest">Secure transaction • TaxBodh Official Support</p>
        </div>
      </div>
    </div>
  );
}

function AuthModal({ dark, onClose }) {
  const [mode, setMode] = useState("signin"); 
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState(null);
  const [resetSent, setResetSent] = useState(false);
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState(false);

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    if (mode !== "reset" && !hasAcceptedTerms) {
      setError("You must accept the Terms and Privacy Policy to continue.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (mode === "reset") {
        await resetPassword(email);
        setResetSent(true);
        setLoading(false);
        return;
      }
      if (mode === "signup") {
        await signUpWithEmail(email, password);
      } else {
        await signInWithEmail(email, password);
      }
      onClose?.();
    } catch (err) {
      setError(friendlyError(err.code));
    }
    setLoading(false);
  };

  const handleGoogle = async () => {
    if (!hasAcceptedTerms && mode !== "reset") {
       setError("You must accept the Terms and Privacy Policy to continue.");
       return;
    }
    setGoogleLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
      onClose?.();
    } catch (err) {
      setError(friendlyError(err.code));
    }
    setGoogleLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: dark ? "rgba(0,0,0,0.7)" : "rgba(0,0,0,0.4)", backdropFilter: "blur(8px)" }}>
      <div
        className="relative rounded-3xl p-8 w-full max-w-md"
        style={{
          background: dark ? "#1C2541" : "#FFFFFF",
          border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "#E2E8F0"}`,
          boxShadow: dark ? "0 25px 60px rgba(0,0,0,0.5)" : "0 25px 60px rgba(0,0,0,0.15)",
          animation: "fadeInUp 0.4s ease",
        }}
      >
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors" style={{ background: dark ? "rgba(255,255,255,0.06)" : "#F1F5F9", color: dark ? "rgba(255,255,255,0.4)" : "#94A3B8" }}>✕</button>

        <div className="text-center mb-6">
          <h2 className="text-2xl font-black tracking-tight bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(135deg, #10B981, #F59E0B, #10B981)", backgroundSize: "200% auto", animation: "shimmer 4s linear infinite" }}>⚡ TaxBodh.com</h2>
          <p className="text-xs mt-1" style={{ color: dark ? "rgba(255,255,255,0.4)" : "#94A3B8" }}>
            {mode === "signup" ? "Create your account — get 100 free credits" : mode === "reset" ? "Reset your password" : "Sign in to continue chatting"}
          </p>
        </div>

        {mode === "reset" ? (
          <form onSubmit={handleEmailAuth}>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" required className="w-full px-4 py-3 rounded-xl text-sm mb-3 outline-none" style={{ background: dark ? "rgba(255,255,255,0.06)" : "#F8FAFC", border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "#E2E8F0"}`, color: dark ? "#E2E8F0" : "#0F172A" }} />
            {resetSent && <p className="text-sm text-center mb-3 font-medium" style={{ color: "#10B981" }}>✓ Reset link sent! Check your email.</p>}
            <button type="submit" disabled={loading} className="w-full py-3 rounded-2xl font-semibold text-white text-sm mb-3 cursor-pointer disabled:opacity-50" style={{ background: "#10B981" }}>{loading ? "Sending..." : "Send Reset Link"}</button>
            <button type="button" onClick={() => { setMode("signin"); setError(null); setResetSent(false); }} className="w-full text-center text-sm cursor-pointer" style={{ color: dark ? "rgba(255,255,255,0.4)" : "#94A3B8" }}>← Back to Sign In</button>
          </form>
        ) : (
          <>
            {mode === "signup" && (
              <div className="space-y-2 mb-4">
                {[["📜", "Income Tax Act 2025"], ["🤖", "AI tax consultations"], ["✨", "100 free credits"]].map(([icon, text], i) => (
                  <div key={i} className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs" style={{ background: dark ? "rgba(255,255,255,0.03)" : "#F8FAFC", color: dark ? "rgba(255,255,255,0.6)" : "#64748B" }}><span>{icon}</span><span>{text}</span></div>
                ))}
              </div>
            )}

            <form onSubmit={handleEmailAuth} className="mb-3">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" required className="w-full px-4 py-3 rounded-xl text-sm mb-2.5 outline-none" style={{ background: dark ? "rgba(255,255,255,0.06)" : "#F8FAFC", border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "#E2E8F0"}`, color: dark ? "#E2E8F0" : "#0F172A" }} />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6 characters)" required minLength={6} className="w-full px-4 py-3 rounded-xl text-sm mb-2.5 outline-none" style={{ background: dark ? "rgba(255,255,255,0.06)" : "#F8FAFC", border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "#E2E8F0"}`, color: dark ? "#E2E8F0" : "#0F172A" }} />
              {mode === "signin" && <button type="button" onClick={() => { setMode("reset"); setError(null); }} className="text-xs mb-2.5 block ml-1 cursor-pointer" style={{ color: "#10B981" }}>Forgot password?</button>}
              
              <label className="flex items-start gap-2 mb-3 cursor-pointer">
                <input type="checkbox" checked={hasAcceptedTerms} onChange={(e) => setHasAcceptedTerms(e.target.checked)} className="mt-1" />
                <span className="text-xs max-w-[90%]" style={{ color: dark ? "rgba(255,255,255,0.6)" : "#64748B" }}>
                  I have read and agree to the <a href="/terms" target="_blank" className="underline text-emerald-500 hover:text-emerald-400">Terms of Service</a> and <a href="/privacy" target="_blank" className="underline text-emerald-500 hover:text-emerald-400">Privacy Policy</a>
                </span>
              </label>

              <button type="submit" disabled={loading} className="w-full py-3 rounded-2xl font-semibold text-white text-sm cursor-pointer disabled:opacity-50" style={{ background: "linear-gradient(135deg, #10B981, #059669)", boxShadow: "0 4px 20px rgba(16,185,129,0.25)" }}>{loading ? "Please wait..." : mode === "signup" ? "Create Account" : "Sign In"}</button>
            </form>

            <div className="flex items-center gap-3 mb-3">
              <div className="flex-1 h-px" style={{ background: dark ? "rgba(255,255,255,0.08)" : "#E2E8F0" }} />
              <span className="text-xs" style={{ color: dark ? "rgba(255,255,255,0.25)" : "#94A3B8" }}>or</span>
              <div className="flex-1 h-px" style={{ background: dark ? "rgba(255,255,255,0.08)" : "#E2E8F0" }} />
            </div>

            <button onClick={handleGoogle} disabled={googleLoading} className="w-full py-3 rounded-2xl font-semibold flex items-center justify-center gap-3 cursor-pointer disabled:opacity-40 text-sm" style={{ background: dark ? "rgba(255,255,255,0.07)" : "#F8FAFC", border: `1px solid ${dark ? "rgba(255,255,255,0.12)" : "#E2E8F0"}`, color: dark ? "#E2E8F0" : "#0F172A" }}>
              {googleLoading ? <div className="w-5 h-5 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" /> : <> <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg> Continue with Google </>}
            </button>

            <p className="text-center text-sm mt-4" style={{ color: dark ? "rgba(255,255,255,0.35)" : "#94A3B8" }}>
              {mode === "signin" ? "Don't have an account?" : "Already have an account?"}{" "}
              <button onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); }} className="font-semibold cursor-pointer" style={{ color: "#10B981" }}>{mode === "signin" ? "Sign Up" : "Sign In"}</button>
            </p>
          </>
        )}

        {error && <p className="text-center text-sm mt-3 py-2 px-3 rounded-xl" style={{ background: dark ? "rgba(239,68,68,0.1)" : "#FEE2E2", color: "#EF4444" }}>{error}</p>}
      </div>
    </div>
  );
}

function VerificationBanner({ dark }) {
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const [checking, setChecking] = useState(false);

  const handleResend = async () => {
    setResending(true);
    try { await resendVerificationEmail(); setResent(true); setTimeout(() => setResent(false), 5000); } catch {}
    setResending(false);
  };

  const handleCheck = async () => {
    setChecking(true);
    try { const u = await reloadCurrentUser(); if (u?.emailVerified) window.location.reload(); } catch {}
    setChecking(false);
  };

  return (
    <div className="px-4 py-2 flex flex-wrap items-center justify-center gap-3 text-[0.65rem] font-bold tracking-tighter uppercase" style={{ background: dark ? "#332a00" : "#FFFBEB", borderBottom: `1px solid ${dark ? "#4d4000" : "#FDE68A"}` }}>
      <span style={{ color: dark ? "#FBBF24" : "#92400E" }}>📧 Verify email to unlock features.</span>
      <div className="flex items-center gap-2">
        <button onClick={handleResend} disabled={resending || resent} className="px-2 py-0.5 rounded border transition-opacity cursor-pointer disabled:opacity-50" style={{ borderColor: dark ? "#FBBF24" : "#D97706", color: dark ? "#FBBF24" : "#D97706" }}>{resent ? "SENT" : resending ? "..." : "RESEND"}</button>
        <button onClick={handleCheck} disabled={checking} className="px-2 py-0.5 rounded border transition-opacity cursor-pointer disabled:opacity-50" style={{ borderColor: "#10B981", color: "#10B981" }}>{checking ? "..." : "CHECK"}</button>
      </div>
    </div>
  );
}

function Sidebar({ credits, onNewChat, sidebarOpen, setSidebarOpen, dark, toggle, user, onOpenAuth, onOpenSettings, chatHistory, onLoadChat, currentChatId, onOpenPricing, onOpenBuy }) {
  return (
    <>
      {sidebarOpen && <div className="fixed inset-0 z-40 lg:hidden" style={{ background: dark ? "rgba(0,0,0,0.8)" : "rgba(0,0,0,0.3)", backdropFilter: "blur(4px)" }} onClick={() => setSidebarOpen(false)} />}
      <aside className={`fixed top-0 left-0 h-full w-[260px] flex flex-col z-50 transition-all duration-300 ease-in-out lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`} style={{ background: dark ? "#000000" : "#FFFFFF", borderRight: `1px solid ${dark ? "#333" : "#E2E8F0"}` }}>
        <div className="flex items-center gap-3 px-6 pt-8 pb-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20"><Zap size={20} fill="currentColor"/></div>
          <h1 className="text-xl font-black tracking-tighter uppercase italic" style={{ color: dark ? "white" : "black" }}>TaxBodh<span className="text-emerald-500">.ai</span></h1>
        </div>

        <div className="px-4 mb-6">
          <button onClick={() => { onNewChat(); setSidebarOpen(false); }} className="w-full py-2.5 px-4 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer border hover:-translate-y-0.5 active:translate-y-0" style={{ background: "transparent", borderColor: "#10B981", color: "#10B981" }}>
            <span className="text-lg">+</span> New Chat
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 custom-scrollbar">
          <p className="text-[10px] font-black uppercase tracking-[2px] opacity-30 mb-4 ml-2">History</p>
          {chatHistory && chatHistory.length > 0 ? (
            <div className="flex flex-col gap-1">
              {chatHistory.map((chat) => (
                <button key={chat.id} onClick={() => onLoadChat(chat.id, chat.messages)} className="group text-left px-3 py-2.5 rounded-xl text-xs font-medium truncate transition-all flex items-center gap-2" style={{ background: currentChatId === chat.id ? (dark ? "#1a1a1a" : "#F1F5F9") : "transparent", color: currentChatId === chat.id ? (dark ? "white" : "black") : (dark ? "rgba(255,255,255,0.4)" : "#64748B") }}>
                  <div className={`w-1.5 h-1.5 rounded-full transition-all ${currentChatId === chat.id ? "bg-emerald-500 scale-100" : "bg-transparent scale-0"}`} />
                  {chat.title || "New Conversation"}
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-[10px] font-bold uppercase tracking-widest opacity-20">
               No history
            </div>
          )}
        </nav>

        <div className="p-4 space-y-4" style={{ background: dark ? "#0a0a0a" : "#fafafa", borderTop: `1px solid ${dark ? "#222" : "#E2E8F0"}` }}>
          {user ? (
            <>
              <div className="space-y-2">
                <button onClick={() => onOpenSettings()} className="w-full py-2 px-3 rounded-lg text-[10px] font-bold uppercase tracking-widest flex items-center gap-3 transition-all hover:bg-black/5 dark:hover:bg-white/5" style={{ color: dark ? "rgba(255,255,255,0.6)" : "#475569" }}>
                  <ShieldCheck size={14}/> Profile & Security
                </button>
                <button onClick={() => onOpenPricing()} className="w-full py-2 px-3 rounded-lg text-[10px] font-bold uppercase tracking-widest flex items-center gap-3 transition-all hover:bg-black/5 dark:hover:bg-white/5" style={{ color: dark ? "rgba(255,255,255,0.6)" : "#475569" }}>
                  <Info size={14}/> Pricing & Limits
                </button>
              </div>

              <div className="rounded-2xl px-5 py-4 border shadow-sm relative overflow-hidden group" style={{ background: dark ? "#111" : "#FFFFFF", borderColor: dark ? "#333" : "#E2E8F0" }}>
                <div className="flex items-center justify-between mb-2">
                   <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Credits</p>
                   <Zap size={14} className="text-amber-500"/>
                </div>
                <div className="flex items-end justify-between">
                   <p className="text-3xl font-black tabular-nums tracking-tighter" style={{ color: dark ? "white" : "black" }}>{credits ?? "—"}</p>
                   <button onClick={() => onOpenBuy()} className="text-[10px] bg-black text-white dark:bg-white dark:text-black font-black px-3 py-1.5 rounded-lg active:scale-95 transition-transform tracking-widest">BUY NOW</button>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <div className="w-10 h-10 rounded-xl overflow-hidden border-2 border-emerald-500/20 shadow-lg">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm font-black bg-emerald-500 text-white">{(user.displayName || user.email || "?")[0].toUpperCase()}</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                   <p className="text-[11px] font-black truncate tracking-tight uppercase" style={{ color: dark ? "white" : "black" }}>{user.displayName || user.email?.split("@")[0]}</p>
                   <button onClick={signOutUser} className="text-[9px] font-bold uppercase tracking-widest text-red-500 hover:underline">Log out</button>
                </div>
                <ThemeToggle dark={dark} toggle={toggle} />
              </div>
            </>
          ) : (
            <div className="space-y-3">
               <button onClick={onOpenAuth} className="w-full py-3.5 px-4 rounded-xl font-black text-xs uppercase tracking-[2px] cursor-pointer text-white transition-all hover:translate-y-[-2px] active:translate-y-0" style={{ background: "#000", boxShadow: "0 10px 20px rgba(0,0,0,0.1)" }}>JOIN TAXBODH</button>
               <ThemeToggle dark={dark} toggle={toggle} />
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

function MessageBubble({ message, dark, onRetry, user }) {
  const isUser = message.role === "user";
  const [showMenu, setShowMenu] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [imageLoading, setImageLoading] = useState(false);

  useEffect(() => {
    // Parse [GEN_PROMPT: ...] and fetch image if present
    const promptMatch = message.content.match(/\[GEN_PROMPT:\s*(.*?)\]/);
    if (promptMatch && !imageUrl && !imageLoading) {
      const prompt = promptMatch[1];
      generateImage(prompt);
    }
  }, [message.content, imageUrl, imageLoading]);

  useEffect(() => {
    const stopAudioHandler = () => setIsPlaying(false);
    window.addEventListener("taxbodh-stop-audio", stopAudioHandler);
    return () => window.removeEventListener("taxbodh-stop-audio", stopAudioHandler);
  }, []);

  const generateImage = async (prompt) => {
    setImageLoading(true);
    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (data.url) setImageUrl(data.url);
    } catch (e) {
      console.error("Image generation failed", e);
    } finally {
      setImageLoading(false);
    }
  };

  const cleanContent = message.content.replace(/\[GEN_PROMPT:\s*(.*?)\]/g, "");

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setShowMenu(false);
  };

  const handleReport = async () => {
    alert("Response flagged for review. Thank you!");
    setShowMenu(false);
    try {
      await addDoc(collection(db, "reports"), {
        content: message.content,
        timestamp: Date.now(),
        userId: user?.uid || "unknown"
      });
    } catch(e) {}
  };

  const handleListen = async () => {
    if (isPlaying) {
      // Pause currently playing audio
      if (window.currentActiveAudio) {
        window.currentActiveAudio.pause();
        window.currentActiveAudio = null;
      }
      setIsPlaying(false);
      return;
    }
    
    setShowMenu(false);

    // Stop and silence any other playing audio globally
    if (window.currentActiveAudio) {
      window.currentActiveAudio.pause();
      window.currentActiveAudio = null;
    }
    window.dispatchEvent(new Event("taxbodh-stop-audio"));

    setIsPlaying(true);
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message.content })
      });
      const data = await res.json();
      if (data.audioContent) {
        // Enforce singleton audio in case multiple fetches resolved at once
        if (window.currentActiveAudio) {
          window.currentActiveAudio.pause();
        }
        window.dispatchEvent(new Event("taxbodh-stop-audio"));
        setIsPlaying(true);

        const audioSrc = `data:audio/mp3;base64,${data.audioContent}`;
        const audio = new Audio(audioSrc);
        window.currentActiveAudio = audio;
        audio.onended = () => { setIsPlaying(false); window.currentActiveAudio = null; };
        audio.play();
      } else {
        setIsPlaying(false);
      }
    } catch {
      setIsPlaying(false);
    }
  };

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4 relative group`} style={{ animation: isUser ? "slideInRight 0.3s ease" : "slideInLeft 0.3s ease" }}>
      <div
        className={`max-w-[85%] lg:max-w-[75%] px-5 py-4 relative ${isUser ? "" : "w-[95%] sm:w-[85%]"}`}
        style={{
          background: isUser ? (dark ? "#065F46" : "#059669") : (dark ? "#0A0A0A" : "#FFFFFF"),
          border: `1px solid ${isUser ? "rgba(16,185,129,0.2)" : (dark ? "#333333" : "#eaeaea")}`,
          color: isUser ? (dark ? "#34D399" : "#FFFFFF") : (dark ? "#EDEDED" : "#171717"),
          borderRadius: "1rem",
          boxShadow: isUser ? "none" : (dark ? "none" : "0 1px 2px rgba(0,0,0,0.05)")
        }}
      >
        {!isUser && (
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 translate-y-[-4px] group-hover:translate-y-0 duration-300">
            <button onClick={handleListen} className={`p-2 rounded-xl border transition-all cursor-pointer ${isPlaying ? 'bg-emerald-500 border-emerald-500 text-white animate-pulse shadow-lg shadow-emerald-500/20' : 'bg-white/5 border-white/10 hover:bg-white/10'}`} title="Listen to response">
              <Volume2 size={16} fill={isPlaying ? "currentColor" : "none"} />
            </button>
            <button onClick={() => setShowMenu(!showMenu)} className="p-2 rounded-xl border bg-white/5 border-white/10 hover:bg-white/10 text-slate-400 cursor-pointer" title="More options">
              <MoreVertical size={16} />
            </button>
            {showMenu && (
              <div className="absolute right-0 top-10 mt-1 w-32 rounded-2xl shadow-2xl z-[100] py-2 overflow-hidden border animate-fadeInUp" style={{ background: dark ? "#111" : "#FFFFFF", borderColor: dark ? "#333" : "#E2E8F0" }}>
                <button onClick={handleCopy} className="w-full text-left px-4 py-2 text-xs font-bold flex items-center gap-2 hover:bg-emerald-500/10 hover:text-emerald-500 transition-colors cursor-pointer tracking-tight"><Copy size={13}/> Copy</button>
                <button onClick={() => { setShowMenu(false); onRetry?.(); }} className="w-full text-left px-4 py-2 text-xs font-bold flex items-center gap-2 hover:bg-emerald-500/10 hover:text-emerald-500 transition-colors cursor-pointer tracking-tight"><RefreshCw size={13}/> Retry</button>
                <div className="h-px bg-white/5 mx-2 my-1" />
                <button onClick={handleReport} className="w-full text-left px-4 py-2 text-xs font-bold flex items-center gap-2 hover:bg-red-500/10 text-red-500 transition-colors cursor-pointer tracking-tight"><AlertTriangle size={13}/> Report</button>
              </div>
            )}
          </div>
        )}
        
        {!isUser && <p className="text-[0.65rem] font-semibold uppercase tracking-wider mb-3 flex items-center gap-1" style={{ color: "rgba(16,185,129,0.7)" }}>⚡ TaxBodh</p>}
        {isUser && message.attachment && <div className="mb-3 px-3 py-2 rounded-lg flex items-center gap-2 bg-black/10"><span className="text-xl shrink-0">📎</span><p className="text-xs truncate">{message.attachment.name}</p></div>}
        
        <div className={`text-[0.95rem] leading-[1.75] wrap-break-word ${isUser ? "" : "prose-markdown"}`}>
          {isUser ? message.content : (
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({node, ...props}) => <h1 className="text-xl font-bold mb-3 mt-5 text-emerald-600 dark:text-emerald-400 border-b border-emerald-500/20 pb-1" {...props}/>,
                h2: ({node, ...props}) => <h2 className="text-lg font-bold mb-2 mt-4 text-emerald-600 dark:text-emerald-500" {...props}/>,
                h3: ({node, ...props}) => <h3 className="text-base font-bold mb-2 mt-3" {...props}/>,
                p: ({node, ...props}) => <p className="mb-3 leading-relaxed last:mb-0" {...props}/>,
                ul: ({node, ...props}) => <ul className="list-disc pl-6 mb-4 space-y-1" {...props}/>,
                ol: ({node, ...props}) => <ol className="list-decimal pl-6 mb-4 space-y-1" {...props}/>,
                li: ({node, ...props}) => <li className="mb-1" {...props}/>,
                a: ({node, ...props}) => <a className="text-emerald-500 hover:text-emerald-400 underline wrap-break-word transition-colors" target="_blank" rel="noopener noreferrer" {...props}/>,
                strong: ({node, ...props}) => <strong className="font-semibold text-emerald-700 dark:text-emerald-400" {...props}/>,
                em: ({node, ...props}) => <em className="italic opacity-90" {...props}/>,
                hr: ({node, ...props}) => <hr className="my-5 border-t-2 border-emerald-500/20" {...props}/>,
                blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-emerald-500/50 pl-4 py-1 my-3 bg-emerald-500/5 rounded-r-lg italic" {...props}/>,
              }}
            >
              {cleanContent}
            </ReactMarkdown>
          )}
        </div>

        {!isUser && imageLoading && (
          <div className="mt-4 p-4 rounded-xl border-2 border-dashed border-emerald-500/20 flex flex-col items-center justify-center gap-3 animate-pulse bg-emerald-500/5">
             <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
             <p className="text-xs font-semibold text-emerald-500/70 tracking-tight">Generating visualization...</p>
          </div>
        )}

        {!isUser && imageUrl && (
          <div className="mt-4 rounded-2xl overflow-hidden border border-emerald-500/20 shadow-lg group/img relative bg-slate-900">
             {/* eslint-disable-next-line @next/next/no-img-element */}
             <img src={imageUrl} alt="AI Visualization" className="w-full h-auto object-cover max-h-[400px] transition-transform duration-500 group-hover/img:scale-[1.02]" />
             <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                <p className="text-[0.65rem] text-white/90 font-black tracking-widest uppercase flex items-center gap-1.5 translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#10B981]" />
                  Visual Tax Intelligence Generated
                </p>
             </div>
          </div>
        )}
        
        {message.sources && message.sources.length > 0 && (
          <div className="mt-8 pt-6 border-t" style={{ borderColor: dark ? "rgba(255,255,255,0.06)" : "#F1F5F9" }}>
            <div className="flex items-center gap-2 mb-4">
              <div className="px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center gap-2 shadow-sm">
                <ShieldCheck size={11} /> Expert Grounding
              </div>
              <div className="h-px flex-1 bg-gradient-to-r from-emerald-500/20 to-transparent" />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {message.sources.map((s, i) => {
                const keywordList = (s.title || "Official Source")
                  .replace(/[\(\)\[\]]/g, "")
                  .split(" ")
                  .filter(w => w.length > 4 && !["Income", "Indian", "India", "Act", "2025", "Legal", "General", "Rules"].includes(w))
                  .slice(0, 2);
                
                const keywords = keywordList.length ? keywordList.join(" • ") : "Reference Data";
                
                return (
                  <a 
                    key={i} 
                    href={s.uri !== "#" ? s.uri : undefined} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="group/src px-4 py-3 rounded-2xl border transition-all hover:bg-emerald-500/5 hover:border-emerald-500/40 hover:translate-y-[-2px] flex items-center justify-between gap-3 shadow-sm"
                    style={{ background: dark ? "#111" : "#FFF", borderColor: dark ? "#222" : "#F1F5F9" }}
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover/src:text-emerald-500 transition-colors truncate">
                        {keywords}
                      </p>
                      <p className="text-[9px] font-bold opacity-30 mt-0.5 group-hover/src:opacity-60 truncate">{s.domain || "Internal Archive"}</p>
                    </div>
                    {s.uri !== "#" && (
                      <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0 opacity-0 group-hover/src:opacity-100 transition-all scale-75 group-hover/src:scale-100">
                        <ExternalLink size={12} />
                      </div>
                    )}
                  </a>
                );
              })}
            </div>
          </div>
        )}
        
        {message.timestamp && <p className="text-[0.6rem] mt-3" style={{ color: isUser ? "rgba(255,255,255,0.4)" : (dark ? "rgba(255,255,255,0.2)" : "#94A3B8"), textAlign: isUser ? "right" : "left" }}>{new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>}
      </div>
    </div>
  );
}

function EmptyState({ dark, isGuest }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 text-center" style={{ animation: "fadeInUp 0.8s ease" }}>
      <div className="mb-8" style={{ animation: "antiGravityFloat 6s ease-in-out infinite" }}>
        <div className="text-7xl mb-2">⚡</div>
        <h2 className="text-5xl sm:text-6xl font-black tracking-tight bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(135deg, #10B981 0%, #F59E0B 50%, #10B981 100%)", backgroundSize: "200% auto", animation: "shimmer 5s linear infinite" }}>TaxBodh.com</h2>
      </div>
      <p className="text-base max-w-md mb-3 leading-relaxed" style={{ color: dark ? "rgba(255,255,255,0.35)" : "#94A3B8" }}>Your AI-powered assistant for Indian tax queries.<br />Ask about income tax, GST, deductions, and more.</p>
      {isGuest && <p className="text-sm mb-8 px-4 py-2 rounded-full font-medium" style={{ background: dark ? "rgba(16,185,129,0.1)" : "#D1FAE5", color: dark ? "#34D399" : "#059669" }}>✨ Try one free message — no sign-in needed!</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
        {[["📋", "Tax slabs for FY 2025-26"], ["🏠", "How to claim HRA exemption?"], ["💰", "Section 80C deductions"], ["📊", "Old vs New tax regime"]].map(([icon, text], i) => (
          <button key={i} className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm text-left transition-all duration-200 cursor-pointer hover:-translate-y-0.5" style={{ background: dark ? "rgba(255,255,255,0.03)" : "#FFFFFF", border: `1px solid ${dark ? "rgba(255,255,255,0.07)" : "#E2E8F0"}`, color: dark ? "rgba(255,255,255,0.5)" : "#64748B", boxShadow: dark ? "none" : "0 2px 10px rgba(0,0,0,0.03)" }}><span className="text-lg">{icon}</span><span>{text}</span></button>
        ))}
      </div>
    </div>
  );
}

function TypingIndicator({ dark }) {
  return (
    <div className="flex justify-start mb-4" style={{ animation: "fadeInUp 0.3s ease" }}>
      <div className="rounded-2xl px-5 py-4" style={{ background: dark ? "#1C2541" : "#F1F5F9", border: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "#E2E8F0"}`, borderRadius: "1rem 1rem 1rem 0.25rem" }}>
        <p className="text-[0.65rem] font-semibold uppercase tracking-wider mb-2 flex items-center gap-1" style={{ color: "rgba(16,185,129,0.7)" }}>⚡ TaxBodh</p>
        <div className="flex gap-1.5">
          {[0, 1, 2].map((i) => <div key={i} className="w-2 h-2 rounded-full bg-emerald-500" style={{ animation: "bounce3 1.4s ease-in-out infinite", animationDelay: `${i * 0.2}s` }} />)}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { user, userData, loading } = useAuth();
  const { dark, toggle } = useTheme();
  
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [credits, setCredits] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showPricing, setShowPricing] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showBuy, setShowBuy] = useState(false);
  const [guestUsed, setGuestUsed] = useState(0); 
  
  const [isThinking, setIsThinking] = useState(false);
  const [webAccess, setWebAccess] = useState(false);
  const [enableImage, setEnableImage] = useState(false);
  const [outputLength, setOutputLength] = useState("short"); // 'short' or 'long'
  const [attachment, setAttachment] = useState(null); 
  const [localSettings, setLocalSettings] = useState({});
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  const isGuest = !user;
  const displayCredits = credits ?? userData?.credits ?? null;
  const needsVerification = user && user.providerData?.some((p) => p.providerId === "password") && !user.emailVerified;

  useEffect(() => {
    if (userData?.settings) setLocalSettings(userData.settings);
  }, [userData]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    if (user && inputRef.current) inputRef.current.focus();
  }, [user]);

  useEffect(() => {
    const used = sessionStorage.getItem("taxbodh-guest-used");
    if (used) setGuestUsed(parseInt(used, 10));
  }, []);

  useEffect(() => {
    if (user) {
      const loadHistory = async () => {
        try {
          const q = query(collection(db, "users", user.uid, "chats"), orderBy("updatedAt", "desc"));
          const snap = await getDocs(q);
          const hist = [];
          snap.forEach(d => hist.push({ id: d.id, ...d.data() }));
          setChatHistory(hist);
        } catch(e) { console.error(e) }
      };
      loadHistory();
    } else {
      setChatHistory([]);
      setCurrentChatId(null);
    }
  }, [user]);

  const handleLoadChat = (id, msgs) => {
    setCurrentChatId(id);
    setMessages(msgs || []);
    setSidebarOpen(false);
  };

  const handleNewChat = () => {
    // If there's an active non-empty chat and we're switching away, summarize it for memory
    if (!isGuest && messages.length > 2 && !currentChatId) {
       // Only auto-summarize if it's longer than a hello
       fetch("/api/summarize", {
         method: "POST",
         headers: { "Content-Type" : "application/json" },
         body: JSON.stringify({
           userId: user.uid,
           chatLog: messages.map(m => `${m.role}: ${m.content}`).join("\n")
         })
       }).catch(console.error);
    }
    setMessages([]);
    setCurrentChatId(null);
    setCredits(null);
    // Force focus to input for premium feel
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleFileChange = (e) => {
    if (isGuest) { setShowAuth(true); e.target.value = ""; return; }
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { alert("⚠️ File size must be less than 10MB to be processed."); e.target.value = ""; return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setAttachment({ name: file.name, mimeType: file.type, base64: ev.target.result.split(",")[1] });
    };
    reader.readAsDataURL(file);
    e.target.value = ""; 
  };

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if ((!text && !attachment) || isLoading) return;

    if (isGuest) {
      if (guestUsed >= GUEST_FREE_LIMIT) { setShowAuth(true); return; }
      setInput(""); setAttachment(null);
      setMessages(prev => [...prev, { role: "user", content: text, attachment: null, timestamp: Date.now() }]);
      setIsLoading(true);
      setTimeout(() => {
        setMessages(prev => [...prev, { role: "assistant", content: `Welcome to TaxBodh.com! 🎉\n\nHere's a quick answer to your query:\n\n"${text}"\n\nFor the latest Indian Income Tax Act 2025, the key tax slabs under the New Regime are:\n\n• ₹0 – ₹4,00,000 → Nil\n• ₹4,00,001 – ₹8,00,000 → 5%\n• ₹8,00,001 – ₹12,00,000 → 10%\n• ₹12,00,001 – ₹16,00,000 → 15%\n• ₹16,00,001 – ₹20,00,000 → 20%\n• ₹20,00,001 – ₹24,00,000 → 25%\n• Above ₹24,00,000 → 30%\n\n📌 Standard Deduction of ₹75,000 is available under the New Regime.\n\n⚡ Sign up for FREE to ask more detailed questions and use file uploads!`, timestamp: Date.now() }]);
        setIsLoading(false);
        const newUsed = guestUsed + 1;
        setGuestUsed(newUsed);
        sessionStorage.setItem("taxbodh-guest-used", String(newUsed));
      }, 1500);
      return;
    }

    const sentAttachment = attachment;
    setInput("");
    setAttachment(null);
    const newMessages = [...messages, { role: "user", content: text || (sentAttachment ? "Attached Document" : ""), attachment: sentAttachment, timestamp: Date.now() }];
    setMessages(newMessages);
    setIsLoading(true);

    let targetChatId = currentChatId;
    if (!isGuest) {
      const isFirstMessage = !currentChatId;
      targetChatId = currentChatId || Date.now().toString();
      
      const chatTitle = text.substring(0, 40) || "Visual Query";
      
      if (isFirstMessage) {
        setCurrentChatId(targetChatId);
        // Optimistic update for UI history
        setChatHistory(prev => [{ id: targetChatId, title: chatTitle, updatedAt: Date.now(), messages: newMessages }, ...prev]);
      }
      
      // Persist to Cloud
      setDoc(doc(db, "users", user.uid, "chats", targetChatId), {
        title: chatTitle,
        updatedAt: serverTimestamp(),
        messages: newMessages
      }, { merge: true }).catch(console.error);
    }

    const payload = {
      userId: user.uid,
      messages: newMessages,
      hasAttachment: !!sentAttachment, 
      attachmentData: sentAttachment, 
      usePro: isThinking,
      webAccess,
      outputLength,
      generateImage: enableImage
    };

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 403 && data.topUpLink) {
          setMessages(prev => [...prev, { role: "assistant", content: `⚠️ ${data.message}\n\n[Top up instantly](${data.topUpLink}) to continue!`, timestamp: Date.now() }]);
        } else {
          setMessages(prev => [...prev, { role: "assistant", content: `❌ ${data.error || "Something went wrong."}`, timestamp: Date.now() }]);
        }
        if (data.credits !== undefined) setCredits(data.credits);
        return;
      }
      setCredits(data.credits);
      setMessages(prev => {
        const finalMsgs = [...prev, { role: "assistant", content: data.reply, sources: data.sources, timestamp: Date.now() }];
        if (!isGuest && targetChatId) {
          setDoc(doc(db, "users", user.uid, "chats", targetChatId), {
            updatedAt: serverTimestamp(),
            messages: finalMsgs
          }, { merge: true }).catch(console.error);
          
          setChatHistory(h => h.map(c => c.id === targetChatId ? { ...c, messages: finalMsgs } : c));
        }
        return finalMsgs;
      });
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "❌ Network error. Please check your connection or file size.", timestamp: Date.now() }]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, user, attachment, isThinking, isGuest, guestUsed, messages, webAccess, outputLength, currentChatId, chatHistory, enableImage]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  if (loading) return null; // basic un-flashy initial load

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: dark ? "#000" : "#F8FAFC" }}>
      {showAuth && <AuthModal dark={dark} onClose={() => setShowAuth(false)} />}
      {showSettings && <SettingsModal dark={dark} onClose={() => setShowSettings(false)} user={user} initialSettings={localSettings} onSettingsUpdated={(s) => setLocalSettings(s)} />}
      {showPricing && <PricingModal dark={dark} onClose={() => setShowPricing(false)} />}
      {showLeaderboard && <LeaderboardModal dark={dark} onClose={() => setShowLeaderboard(false)} />}
      {showBuy && <BuyCreditsModal dark={dark} onClose={() => setShowBuy(false)} user={user} />}

      <Sidebar 
        credits={displayCredits} 
        onNewChat={handleNewChat} 
        sidebarOpen={sidebarOpen} 
        setSidebarOpen={setSidebarOpen} 
        dark={dark} 
        toggle={toggle} 
        user={user} 
        onOpenAuth={() => setShowAuth(true)} 
        onOpenSettings={() => setShowSettings(true)} 
        onOpenPricing={() => setShowPricing(true)}
        onOpenBuy={() => setShowBuy(true)}
        chatHistory={chatHistory} 
        onLoadChat={handleLoadChat} 
        currentChatId={currentChatId} 
      />

      <main className="flex-1 flex flex-col h-screen lg:ml-[260px]">
        {needsVerification && <VerificationBanner dark={dark} />}

        <header className="flex flex-wrap items-center px-4 sm:px-6 py-3 sticky top-0 z-30 shrink-0 gap-y-3" style={{ background: dark ? "rgba(11,19,43,0.8)" : "rgba(255,255,255,0.85)", backdropFilter: "blur(16px)", borderBottom: `1px solid ${dark ? "rgba(255,255,255,0.06)" : "#E2E8F0"}` }}>
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden mr-3 text-xl cursor-pointer flex items-center pr-1" style={{ color: dark ? "rgba(255,255,255,0.4)" : "#94A3B8" }}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 12h18M3 6h18M3 18h18"/></svg></button>
          <div className="flex-1 min-w-[200px]">
            <h2 className="text-sm font-semibold flex items-center gap-2" style={{ color: dark ? "rgba(255,255,255,0.8)" : "#0F172A" }}>Tax Consultation <span className="px-2 py-0.5 rounded-md text-[0.6rem] font-bold tracking-wider uppercase bg-emerald-500/10 text-emerald-500">Active</span></h2>
            <p className="text-[0.65rem] mt-0.5 hidden sm:block" style={{ color: "rgba(16,185,129,0.8)" }}>Powered by Gemini 2.5 • Official Indian Tax Act Information</p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {!isGuest && (
              <>
                <button onClick={() => setShowLeaderboard(true)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 transition-colors shrink-0" title="View Weekly Leaderboard">
                  <Trophy size={18} />
                </button>
                <div className="relative group/mode">
                  <button 
                    onClick={() => setOutputLength(outputLength === "short" ? "long" : "short")}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:bg-black/5 dark:hover:bg-white/5 border border-transparent hover:border-emerald-500/20"
                    style={{ color: outputLength === "long" ? "#10B981" : (dark ? "rgba(255,255,255,0.4)" : "#64748B") }}
                  >
                    {outputLength === "short" ? <RefreshCw size={12} className="opacity-50" /> : <Zap size={12} fill="currentColor" />}
                    {outputLength === "short" ? "Brief Info" : "Deep Analysis"}
                  </button>
                  <div className="absolute right-0 top-full mt-1 w-48 p-2 rounded-2xl border bg-white dark:bg-black shadow-2xl scale-95 opacity-0 pointer-events-none group-hover/mode:scale-100 group-hover/mode:opacity-100 group-hover/mode:pointer-events-auto transition-all z-40" style={{ borderColor: dark ? "#333" : "#E2E8F0" }}>
                    <button onClick={() => setOutputLength("short")} className="w-full text-left p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                      <p className="text-[10px] font-black uppercase tracking-widest mb-0.5" style={{ color: outputLength === "short" ? "#10B981" : (dark ? "white" : "black") }}>Brief Mode</p>
                      <p className="text-[9px] opacity-40 leading-tight">Fast, concise tax overviews with essential laws only.</p>
                    </button>
                    <button onClick={() => setOutputLength("long")} className="w-full text-left p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 mt-1 transition-colors">
                      <p className="text-[10px] font-black uppercase tracking-widest mb-0.5" style={{ color: outputLength === "long" ? "#10B981" : (dark ? "white" : "black") }}>Deep Mode</p>
                      <p className="text-[9px] opacity-40 leading-tight">Comprehensive CA-level analysis with edge cases.</p>
                    </button>
                  </div>
                </div>

                <div className="h-4 w-px bg-slate-400/20" />

                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setWebAccess(!webAccess)} 
                    className="flex flex-col items-center gap-1 group transition-all"
                    title="Live Web Intelligence"
                  >
                    <div className={`w-8 h-4 rounded-full relative transition-colors ${webAccess ? "bg-emerald-500" : (dark ? "bg-white/10" : "bg-slate-200")}`}>
                      <div className="absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform shadow-sm" style={{ transform: webAccess ? "translateX(18px)" : "translateX(2px)" }} />
                    </div>
                    <span className="text-[0.55rem] font-black uppercase tracking-tighter" style={{ color: webAccess ? "#10B981" : "#94A3B8" }}>Web AI</span>
                  </button>

                  <button 
                    onClick={() => setIsThinking(!isThinking)} 
                    className="flex flex-col items-center gap-1 group transition-all"
                    title="Think Mode (Deep Reasoning)"
                  >
                    <div className={`w-8 h-4 rounded-full relative transition-colors ${isThinking ? "bg-amber-500" : (dark ? "bg-white/10" : "bg-slate-200")}`}>
                      <div className="absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform shadow-sm" style={{ transform: isThinking ? "translateX(18px)" : "translateX(2px)" }} />
                    </div>
                    <span className="text-[0.55rem] font-black uppercase tracking-tighter" style={{ color: isThinking ? "#F59E0B" : "#94A3B8" }}>Think</span>
                  </button>

                  <button 
                    onClick={() => setEnableImage(!enableImage)} 
                    className="flex flex-col items-center gap-1 group transition-all"
                    title="Visual Visualization"
                  >
                    <div className={`w-8 h-4 rounded-full relative transition-colors ${enableImage ? "bg-purple-500" : (dark ? "bg-white/10" : "bg-slate-200")}`}>
                      <div className="absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform shadow-sm" style={{ transform: enableImage ? "translateX(18px)" : "translateX(2px)" }} />
                    </div>
                    <span className="text-[0.55rem] font-black uppercase tracking-tighter" style={{ color: enableImage ? "#A855F7" : "#94A3B8" }}>Visual</span>
                  </button>
                </div>
              </>
            )}
            {isGuest && (
              <button onClick={() => setShowAuth(true)} className="text-[0.7rem] px-5 py-2.5 rounded-2xl font-black cursor-pointer text-white tracking-widest shadow-xl transition-all hover:scale-[1.02] active:scale-95 flex items-center gap-2 group" style={{ background: "linear-gradient(135deg, #10B981, #059669)", boxShadow: "0 8px 16px rgba(16,185,129,0.2)" }}>
                JOIN TAXBODH
                <Zap size={14} className="group-hover:fill-white" />
              </button>
            )}
            {!isGuest && (
              <div className="flex items-center gap-2 pl-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-black tracking-tight border shadow-inner transition-colors" style={{ background: dark ? "rgba(245,158,11,0.08)" : "rgba(245,158,11,0.03)", borderColor: dark ? "rgba(245,158,11,0.15)" : "rgba(245,158,11,0.1)", color: "#F59E0B" }}>
                  <Zap size={10} fill="currentColor"/>
                  <span className="text-xs italic">{displayCredits ?? "—"}</span>
                </div>
              </div>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 pb-2" id="chatbox">
          <div className="max-w-3xl mx-auto flex flex-col min-h-full justify-end">
            {messages.length === 0 ? <EmptyState dark={dark} isGuest={isGuest} /> : (
              <div className="mt-auto flex flex-col justify-end min-h-full">
                {messages.map((msg, i) => <MessageBubble key={i} message={msg} dark={dark} user={user} onRetry={() => {
                  if (i === messages.length - 1 && msg.role === "assistant") {
                     // remove the last message and regenerate
                     const popped = messages.slice(0, -1);
                     const lastUserMessage = popped[popped.length - 1];
                     if (lastUserMessage) {
                       setMessages(popped.slice(0, -1));
                       setInput(lastUserMessage.content);
                       if (lastUserMessage.attachment) setAttachment(lastUserMessage.attachment);
                       // We can't immediately call handleSend because state setting is async,
                       // But the user can just hit Enter again. For perfect UX, we just put it back in input.
                     }
                  }
                }} />)}
                {isLoading && <TypingIndicator dark={dark} />}
                <div ref={messagesEndRef} className="h-4" />
              </div>
            )}
          </div>
        </div>

        {isGuest && guestUsed >= GUEST_FREE_LIMIT && messages.length > 0 && (
          <div className="px-4 py-3 text-center" style={{ background: dark ? "rgba(16,185,129,0.1)" : "#D1FAE5", borderTop: `1px solid ${dark ? "rgba(16,185,129,0.2)" : "#A7F3D0"}` }}>
            <p className="text-sm font-medium mb-2" style={{ color: dark ? "#34D399" : "#065F46" }}>🎉 You&apos;ve used your free message! Sign up to get <strong>100 free credits</strong> and keep chatting.</p>
            <button onClick={() => setShowAuth(true)} className="px-6 py-2 rounded-xl text-white text-sm font-semibold cursor-pointer" style={{ background: "linear-gradient(135deg, #10B981, #059669)", boxShadow: "0 4px 15px rgba(16,185,129,0.3)" }}>Create Free Account</button>
          </div>
        )}

        <div className="shrink-0 px-4 sm:px-6 py-4 pt-2" style={{ background: dark ? "rgba(28,37,65,0.7)" : "rgba(255,255,255,0.85)", backdropFilter: "blur(20px)", borderTop: `1px solid ${dark ? "rgba(255,255,255,0.06)" : "transparent"}` }}>
          <div className="max-w-3xl mx-auto relative group">
            {attachment && (
              <div className="absolute -top-12 left-0 right-0 flex justify-start z-10 px-2" style={{ animation: "fadeInUp 0.2s ease" }}>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg shadow-lg text-xs" style={{ background: dark ? "#1E293B" : "#FFFFFF", border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "#E2E8F0"}`, color: dark ? "#E2E8F0" : "#1E293B" }}>
                  <span>📎</span><span className="max-w-[150px] truncate font-medium">{attachment.name}</span><button onClick={() => setAttachment(null)} className="ml-2 w-5 h-5 rounded-full flex items-center justify-center hover:bg-black/10 cursor-pointer text-red-500">×</button>
                </div>
              </div>
            )}

            <div className="flex items-end gap-2 rounded-2xl px-3 py-2 transition-all relative z-20" style={{ background: dark ? "#162040" : "#FFFFFF", border: `1px solid ${attachment ? "#10B981" : (dark ? "rgba(255,255,255,0.15)" : "#CBD5E1")}`, boxShadow: dark ? "0 4px 20px rgba(0,0,0,0.3)" : "0 4px 15px rgba(0,0,0,0.05)" }}>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".pdf,.png,.jpg,.jpeg,.csv,.xlsx,.txt" />
              <button onClick={(e) => { if (isGuest) { e.preventDefault(); setShowAuth(true); } else fileInputRef.current?.click(); }} title="Upload file up to 10MB (Costs 15 credits)" className="w-10 h-10 rounded-xl flex items-center justify-center text-lg cursor-pointer shrink-0 transition-colors" style={{ background: attachment ? "rgba(16,185,129,0.15)" : "transparent", color: attachment ? "#10B981" : (dark ? "rgba(255,255,255,0.3)" : "#94A3B8") }}>📎</button>

              <input ref={inputRef} type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} placeholder={attachment ? "Ask about this file..." : "Ask about Indian tax laws..."} disabled={isLoading} onFocus={() => { if (isGuest && guestUsed >= GUEST_FREE_LIMIT) setShowAuth(true); }} className="flex-1 bg-transparent border-none outline-none text-[0.95rem] py-2 px-1 disabled:opacity-40 min-w-0" style={{ color: dark ? "rgba(255,255,255,0.9)" : "#0F172A" }} />
              
              <div className="flex items-center gap-2 shrink-0 self-center pb-1">
                {(!isGuest && (input.trim() || attachment)) && (
                  <div className="text-right leading-none"><p className="text-[0.55rem] font-bold tracking-wider uppercase mb-0.5" style={{ color: dark ? "rgba(255,255,255,0.4)" : "#94A3B8" }}>Cost</p><p className="text-[0.7rem] font-semibold flex items-center gap-0.5" style={{ color: "#F59E0B" }}>⚡{isThinking ? "25" : (attachment ? "15" : "5")}</p></div>
                )}
                {isGuest && input.trim() && <span className="text-[0.65rem] px-2 py-1 rounded-md font-bold tracking-wider" style={{ background: "rgba(16,185,129,0.1)", color: "#10B981" }}>FREE</span>}
                <button onClick={() => { if (isGuest && guestUsed >= GUEST_FREE_LIMIT) setShowAuth(true); else handleSend(); }} disabled={(!input.trim() && !attachment) || isLoading} className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed transition-all" style={{ background: ((input.trim() || attachment) && !isLoading) ? "#10B981" : (dark ? "rgba(255,255,255,0.1)" : "#E2E8F0"), boxShadow: ((input.trim() || attachment) && !isLoading) ? "0 4px 15px rgba(16,185,129,0.35)" : "none" }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: "rotate(45deg) translateX(-1px)" }}><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>
                </button>
              </div>
            </div>
            
            <p className="text-[0.6rem] text-center mt-3" style={{ color: dark ? "rgba(255,255,255,0.3)" : "#94A3B8" }}>{isGuest ? "Sign up for 100 free credits and unlimited AI tax advice." : "TaxBodh.com can make mistakes. Always consult a certified CA for critical financial decisions."}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
