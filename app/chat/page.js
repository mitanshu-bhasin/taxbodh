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
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { db } from "@/lib/firebase";
import { 
  Copy, AlertTriangle, RefreshCw, Volume2, MoreVertical, 
  ShieldCheck, Zap, Info, CreditCard, ExternalLink, 
  Trophy, BarChart2, Trash2, X, Paperclip, Edit2, Send, BrainCircuit, ScanSearch, PlusCircle, Sparkles
} from "lucide-react";
import { doc, setDoc, collection, addDoc, serverTimestamp, getDocs, query, orderBy, deleteDoc } from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import ClientFilesModal from "@/components/ClientFilesModal";
import Sidebar from "@/components/Sidebar/Sidebar";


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


function SettingsModal({ dark, onClose, user, initialSettings, onSettingsUpdated, pastSummaries, onClearMemory }) {
  const [name, setName] = useState(initialSettings?.name || "");
  const [dob, setDob] = useState(initialSettings?.dob || "");
  const [customInstruction, setCustomInstruction] = useState(initialSettings?.customInstruction || "");
  const [usePastChatSummary, setUsePastChatSummary] = useState(initialSettings?.usePastChatSummary !== false);
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(initialSettings?.leaderboardOptIn || false);
  const [photoUrl, setPhotoUrl] = useState(user?.photoURL || "");
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [editingIdx, setEditingIdx] = useState(null);
  const [editText, setEditText] = useState("");
  const [deleteConfirmIdx, setDeleteConfirmIdx] = useState(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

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

  const handleUpdateMemoryItem = async (idx, content) => {
    if (!user) return;
    const newSummaries = [...pastSummaries];
    newSummaries[idx] = content.trim();
    try {
      await setDoc(doc(db, "users", user.uid), { pastSummaries: newSummaries }, { merge: true });
      onSettingsUpdated({ ...initialSettings, pastSummaries: newSummaries }, true); // Pass a flag to indicate memory update
      setEditingIdx(null);
    } catch (e) {
      alert("Failed to update memory.");
    }
  };

  const handleDeleteMemoryItem = async (idx) => {
    if (!user) return;
    const newSummaries = [...pastSummaries];
    newSummaries.splice(idx, 1);
    try {
      await setDoc(doc(db, "users", user.uid), { pastSummaries: newSummaries }, { merge: true });
      onSettingsUpdated({ ...initialSettings, pastSummaries: newSummaries }, true);
      setDeleteConfirmIdx(null);
    } catch (e) {
      alert("Failed to delete memory.");
    }
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center px-4" style={{ background: dark ? "rgba(0,0,0,0.85)" : "rgba(0,0,0,0.5)", backdropFilter: "blur(12px)" }}>
      <div
        className="relative rounded-3xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] shadow-2xl"
        style={{
          background: dark ? "#0a0a0a" : "#FFFFFF",
          border: `1px solid ${dark ? "#222" : "#E2E8F0"}`,
          animation: "fadeInUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          color: dark ? "white" : "black"
        }}
      >
        <button onClick={onClose} className="absolute top-5 right-5 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all hover:bg-white/10 hover:rotate-90 active:scale-90 text-slate-400 z-10" aria-label="Close modal"><X size={24} /></button>
        
        <div className="flex border-b" style={{ borderColor: dark ? "#1a1a1a" : "#F1F5F9" }}>
          <button onClick={() => setActiveTab("profile")} className={`px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-2 ${activeTab === "profile" ? "text-emerald-500 bg-emerald-500/5" : "opacity-30 hover:opacity-100"}`}>
             <div className={`w-2 h-2 rounded-full ${activeTab === "profile" ? "bg-emerald-500 shadow-[0_0_12px_#10B981]" : "bg-transparent border border-white/20"}`} />
             User Identity
          </button>
          <button onClick={() => setActiveTab("memory")} className={`px-8 py-5 text-[10px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-2 ${activeTab === "memory" ? "text-emerald-500 bg-emerald-500/5" : "opacity-30 hover:opacity-100"}`}>
             <div className={`w-2 h-2 rounded-full ${activeTab === "memory" ? "bg-emerald-500 shadow-[0_0_12px_#10B981]" : "bg-transparent border border-white/20"}`} />
             Neural Memory
          </button>
        </div>

        <div className="p-10 overflow-y-auto custom-scrollbar">
          {activeTab === "profile" ? (
            <form onSubmit={handleSave} className="space-y-6">
              <h2 className="text-2xl font-black mb-6 flex items-center gap-2 outfit tracking-tight">⚙️ Personalize Identity</h2>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] mb-2 opacity-40">Security Name</label>
                <input type="text" value={name} onChange={e=>setName(e.target.value)} placeholder="Full Name" className="w-full px-5 py-4 rounded-2xl text-sm outline-none transition-all focus:ring-4 focus:ring-emerald-500/10 font-bold" style={{ background: dark ? "rgba(255,255,255,0.03)" : "#F8FAFC", border: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "#E2E8F0"}` }} />
              </div>
              <div className="flex items-center gap-5 py-2">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-emerald-500/20 shrink-0 flex items-center justify-center bg-emerald-500/10 shadow-xl relative">
                   {/* eslint-disable-next-line @next/next/no-img-element */}
                   {photoUrl && <img src={photoUrl} alt="Profile" className="object-cover absolute inset-0 z-10 w-full h-full" onError={(e) => { e.target.style.display = 'none'; }} />}
                   <span className="text-2xl font-black text-emerald-500 absolute z-0">{(user?.displayName || user?.email || "?")[0].toUpperCase()}</span>
                </div>
                <div className="flex-1">
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] mb-2 opacity-40">Avatar Source URL</label>
                  <input type="url" value={photoUrl} onChange={e=>setPhotoUrl(e.target.value)} placeholder="https://..." className="w-full px-5 py-3 rounded-2xl text-[11px] outline-none transition-all focus:ring-4 focus:ring-emerald-500/10 font-mono" style={{ background: dark ? "rgba(255,255,255,0.03)" : "#F8FAFC", border: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "#E2E8F0"}` }} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-[0.2em] mb-2 opacity-40">Birth Registry</label>
                  <input type="date" value={dob} onChange={e=>setDob(e.target.value)} className="w-full px-5 py-4 rounded-2xl text-sm outline-none transition-all focus:ring-4 focus:ring-emerald-500/10 font-bold" style={{ background: dark ? "rgba(255,255,255,0.03)" : "#F8FAFC", border: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "#E2E8F0"}` }} />
                </div>
                <div className="col-span-2">
                   <label className="block text-[10px] font-black uppercase tracking-[0.2em] mb-2 opacity-40">Leaderboard Participation</label>
                   <button type="button" onClick={()=>setLeaderboardOptIn(!leaderboardOptIn)} className={`w-full py-5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all border-2 flex items-center justify-center gap-3 ${leaderboardOptIn ? 'bg-amber-500 text-white border-amber-400 shadow-[0_20px_40px_-10px_rgba(245,158,11,0.3)]' : 'bg-slate-100 border-slate-200 text-slate-500 dark:bg-white/5 dark:border-white/10 dark:text-slate-400 hover:border-emerald-500/30'}`}>
                      {leaderboardOptIn ? <><Trophy size={18} fill="white" className="animate-bounce"/> Ranked Competitor</> : <><Trophy size={18} className="opacity-40"/> Go Public (Opt In)</>}
                   </button>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black uppercase tracking-[0.2em] mb-2 opacity-40">Agent Instructions</label>
                <textarea value={customInstruction} onChange={e=>setCustomInstruction(e.target.value)} rows="3" placeholder="Context for tailored tax advice..." className="w-full px-5 py-4 rounded-2xl text-sm outline-none resize-none transition-all focus:ring-4 focus:ring-emerald-500/10 font-medium" style={{ background: dark ? "rgba(255,255,255,0.03)" : "#F8FAFC", border: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "#E2E8F0"}` }} />
              </div>
              <label className="flex items-start gap-3 cursor-pointer pt-2 group">
                <input type="checkbox" checked={usePastChatSummary} onChange={e=>setUsePastChatSummary(e.target.checked)} className="mt-1 w-4 h-4 accent-emerald-500" />
                <span className="text-[10px] font-black uppercase tracking-widest opacity-40 group-hover:opacity-100 transition-opacity leading-tight">Sync Brain: Utilize past conversation summaries</span>
              </label>
              <button type="submit" disabled={saving} className="w-full py-5 mt-4 rounded-2xl font-black bg-emerald-500 text-white text-xs uppercase tracking-[0.3em] shadow-2xl shadow-emerald-500/20 cursor-pointer disabled:opacity-50 transition-all hover:translate-y-[-2px] active:translate-y-0">
                {saving ? "Processing..." : "Update Intelligence Node"}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-black mb-2 outfit tracking-tight flex items-center gap-3">🧠 AI Neural Memory</h2>
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-8">Management of learned contextual data</p>
              </div>

              {pastSummaries && pastSummaries.length > 0 ? (
                <div className="space-y-4">
                  {pastSummaries.map((summary, idx) => (
                    <div key={idx} className="p-6 rounded-2xl border text-xs leading-relaxed font-medium relative group transition-all hover:border-emerald-500/30" style={{ background: dark ? "rgba(255,255,255,0.02)" : "#F8FAFC", borderColor: dark ? "rgba(255,255,255,0.06)" : "#E2E8F0" }}>
                      <div className="absolute -left-1 top-6 w-1 h-8 bg-emerald-500 rounded-full shadow-[0_0_10px_#10B981]" />
                      
                              {editingIdx === idx ? (
                                <div className="space-y-4">
                                  <textarea 
                                    value={editText} 
                                    onChange={(e) => setEditText(e.target.value)}
                                    className="w-full p-4 rounded-xl border bg-transparent font-medium resize-none outline-none transition-all focus:ring-4 focus:ring-emerald-500/10"
                                    style={{ borderColor: dark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.1)", background: dark ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.5)", color: dark ? 'white' : 'black' }}
                                    rows={6}
                                  />
                                  <div className="flex justify-end gap-3">
                                    <button type="button" onClick={() => setEditingIdx(null)} className="px-5 py-2.5 rounded-xl bg-slate-500/10 hover:bg-slate-500/20 text-slate-500 transition-colors font-black uppercase text-[10px] tracking-widest cursor-pointer">Cancel</button>
                                     <button type="button" onClick={async () => {
                                        const newSummaries = [...pastSummaries];
                                        newSummaries[idx] = editText;
                                        try {
                                          await setDoc(doc(db, "users", user.uid), { pastSummaries: newSummaries }, { merge: true });
                                          onSettingsUpdated({ pastSummaries: newSummaries }, true);
                                          setEditingIdx(null);
                                        } catch (err) {
                                          console.error("Update failed:", err);
                                        }
                                     }} className="px-6 py-2.5 rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 shadow-xl shadow-emerald-500/20 transition-all font-black uppercase text-[10px] tracking-widest cursor-pointer">Save Item</button>
                                  </div>
                                </div>
                              ) : deleteConfirmIdx === idx ? (
                                <div className="text-center py-4">
                                   <p className="text-sm font-bold text-red-500 mb-6">Permanently delete this neural summary?</p>
                                   <div className="flex justify-center gap-4">
                                     <button type="button" onClick={() => setDeleteConfirmIdx(null)} className="px-5 py-2.5 rounded-xl bg-slate-500/10 text-slate-500 font-black uppercase text-[10px] tracking-widest cursor-pointer">Back</button>
                                     <button type="button" onClick={async () => {
                                        const newSummaries = [...pastSummaries];
                                        newSummaries.splice(idx, 1);
                                        try {
                                          await setDoc(doc(db, "users", user.uid), { pastSummaries: newSummaries }, { merge: true });
                                          onSettingsUpdated({ pastSummaries: newSummaries }, true);
                                          setDeleteConfirmIdx(null);
                                        } catch (err) {
                                          console.error("Delete failed:", err);
                                        }
                                     }} className="px-6 py-2.5 rounded-xl bg-red-500 text-white shadow-xl shadow-red-500/20 font-black uppercase text-[10px] tracking-widest cursor-pointer flex items-center gap-2">Confirm Delete</button>
                                   </div>
                                </div>
                              ) : (
                                <div className="pr-12 group-hover:pr-14 transition-all">
                                  {summary}
                                  <div className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-all flex flex-col gap-2 scale-90 group-hover:scale-100">
                                    <button type="button" onClick={() => {
                                      setEditingIdx(idx);
                                      setEditText(summary);
                                      setDeleteConfirmIdx(null);
                                    }} className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white transition-all cursor-pointer flex items-center justify-center"><Edit2 size={14}/></button>
                                    <button type="button" onClick={() => {
                                      setDeleteConfirmIdx(idx);
                                      setEditingIdx(null);
                                    }} className="w-8 h-8 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all cursor-pointer flex items-center justify-center"><Trash2 size={14}/></button>
                                  </div>
                                </div>
                              )}
                    </div>
                  ))}
                  
                  {confirmClearAll ? (
                    <div className="w-full py-6 mt-8 rounded-2xl bg-red-500/10 border border-red-500/20 text-center flex flex-col items-center shadow-inner">
                      <p className="text-red-500 font-bold mb-4 px-4 text-xs">This will erase all learned personalization. Are you sure?</p>
                      <div className="flex gap-3">
                        <button onClick={() => setConfirmClearAll(false)} className="px-5 py-2 rounded-xl border border-slate-500/30 text-slate-500 hover:bg-slate-500/10 font-bold transition-all text-[11px] uppercase tracking-widest cursor-pointer">Cancel</button>
                        <button onClick={onClearMemory} className="px-5 py-2 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 shadow-xl shadow-red-500/20 transition-all text-[11px] uppercase tracking-widest cursor-pointer flex items-center gap-2"><Trash2 size={14}/> Yes, Purge All</button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmClearAll(true)} className="w-full py-4 rounded-2xl font-black text-red-500 border border-red-500/20 hover:bg-red-500/10 transition-all text-[10px] uppercase tracking-[0.3em] mt-8 cursor-pointer relative overflow-hidden group">
                      <span className="relative z-10 flex items-center justify-center gap-2"><Trash2 size={14}/> Purge All Memory</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-center py-20 flex flex-col items-center">
                  <div className="w-20 h-20 rounded-4xl bg-emerald-500/5 flex items-center justify-center text-4xl mb-6">🎐</div>
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-20">Neural Cache Empty</p>
                  <p className="text-[11px] mt-4 opacity-40 max-w-[200px] leading-relaxed font-bold">Brain data is automatically extracted after high-quality interactions.</p>
                </div>
              )}
            </div>
          )}
        </div>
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
    <div className="fixed inset-0 z-100 flex items-center justify-center px-4" style={{ background: dark ? "rgba(0,0,0,0.85)" : "rgba(0,0,0,0.5)", backdropFilter: "blur(12px)" }}>
      <div className="relative rounded-4xl p-10 w-full max-w-lg overflow-hidden shadow-2xl" style={{ background: dark ? "#0a0a0a" : "#FFFFFF", border: `1px solid ${dark ? "#222" : "#E2E8F0"}`, color: dark ? "white" : "black", animation: "fadeInUp 0.3s ease" }}>
        <button onClick={onClose} className="absolute top-6 right-6 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all hover:bg-white/10 active:scale-90 text-slate-400"><X size={24} /></button>
        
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
              <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-slate-300 dark:border-slate-700 bg-slate-200 dark:bg-slate-800 relative flex items-center justify-center">
                {l.photo ? (
                  <img src={l.photo} alt={l.name} className="object-cover absolute inset-0 z-10 w-full h-full" onError={(e) => { e.target.style.display = 'none'; }} />
                ) : (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-500/10 text-[10px] font-bold text-slate-400 capitalize">
                    {l.name ? l.name[0].toUpperCase() : "U"}
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold truncate text-sm">{l.name}</p>
                <p className="text-[10px] opacity-60">Credits Used: {l.spent} • Weekly Participant</p>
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
    <div className="fixed inset-0 z-100 flex items-center justify-center px-4" style={{ background: dark ? "rgba(0,0,0,0.85)" : "rgba(0,0,0,0.5)", backdropFilter: "blur(12px)" }}>
      <div className="relative rounded-3xl p-10 w-full max-w-lg overflow-hidden shadow-2xl" style={{ background: dark ? "#000000" : "#FFFFFF", border: `1px solid ${dark ? "#222" : "#E2E8F0"}`, color: dark ? "white" : "black", animation: "fadeInUp 0.3s ease" }}>
        <button onClick={onClose} className="absolute top-6 right-6 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all hover:bg-white/10 active:scale-90 text-slate-400"><X size={24} /></button>
        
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
    <div className="fixed inset-0 z-100 flex items-center justify-center px-4" style={{ background: dark ? "rgba(0,0,0,0.85)" : "rgba(0,0,0,0.5)", backdropFilter: "blur(12px)" }}>
      <div
        className="relative rounded-4xl p-10 w-full max-w-md shadow-2xl"
        style={{
          background: dark ? "#0a0a0a" : "#FFFFFF",
          border: `1px solid ${dark ? "#222" : "#E2E8F0"}`,
          animation: "fadeInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <button onClick={onClose} className="absolute top-6 right-6 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all hover:bg-white/10 active:scale-90 text-slate-400"><X size={24} /></button>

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


function MessageBubble({ message, dark, onRetry, user }) {
  const isUser = message.role === "user";
  const [showMenu, setShowMenu] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [imageLoading, setImageLoading] = useState(false);

  const generateImage = useCallback(async (prompt) => {
    setImageLoading(true);
    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, userId: user?.uid }),
      });
      const data = await res.json();
      if (data.url) setImageUrl(data.url);
    } catch (e) {
      console.error("Image generation failed", e);
    } finally {
      setImageLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    // Parse [GEN_PROMPT: ...] and fetch image if present
    const promptMatch = message.content.match(/\[GEN_PROMPT:\s*(.*?)\]/);
    if (promptMatch && !imageUrl && !imageLoading) {
      const prompt = promptMatch[1];
      generateImage(prompt);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message.content]);

  useEffect(() => {
    const stopAudioHandler = () => setIsPlaying(false);
    window.addEventListener("taxbodh-stop-audio", stopAudioHandler);
    return () => window.removeEventListener("taxbodh-stop-audio", stopAudioHandler);
  }, []);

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
              <div className="absolute right-0 top-10 mt-1 w-32 rounded-2xl shadow-2xl z-100 py-2 overflow-hidden border animate-fadeInUp" style={{ background: dark ? "#111" : "#FFFFFF", borderColor: dark ? "#333" : "#E2E8F0" }}>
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
             <Image src={imageUrl} alt="AI Visualization" width={800} height={400} unoptimized className="w-full h-auto object-cover max-h-[400px] transition-transform duration-500 group-hover/img:scale-[1.02]" />
             <div className="absolute inset-x-0 bottom-0 p-3 bg-linear-to-t from-black/80 to-transparent">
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
              <div className="h-px flex-1 bg-linear-to-r from-emerald-500/20 to-transparent" />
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

function SkeletonMessage({ dark }) {
  return (
    <div className="flex justify-start mb-6 animate-pulse w-full max-w-3xl">
      <div className="w-full p-6 rounded-2xl border" style={{ background: dark ? "#0A0A0A" : "#FFFFFF", borderColor: dark ? "#333" : "#eaeaea" }}>
        <div className="flex items-center gap-2 mb-4">
           <div className="w-6 h-6 rounded-lg bg-emerald-500/20" />
           <div className="h-2 w-24 rounded bg-emerald-500/10" />
        </div>
        <div className="space-y-3">
          <div className="h-2.5 w-[90%] rounded bg-slate-300/10" />
          <div className="h-2.5 w-[95%] rounded bg-slate-300/10" />
          <div className="h-2.5 w-[70%] rounded bg-slate-300/10" />
          <div className="h-2.5 w-[85%] rounded bg-slate-300/10" />
        </div>
        <div className="mt-8 flex gap-3">
           <div className="h-10 w-24 rounded-xl bg-slate-300/5 border border-slate-300/10" />
           <div className="h-10 w-24 rounded-xl bg-slate-300/5 border border-slate-300/10" />
        </div>
      </div>
    </div>
  );
}

function TypingIndicator({ dark }) {
  return (
    <div className="flex justify-start mb-4" style={{ animation: "fadeInUp 0.3s ease" }}>
      <div className="rounded-2xl px-5 py-4" style={{ background: dark ? "#1C2541" : "#F1F5F9", border: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "#E2E8F0"}`, borderRadius: "1rem 1rem 1rem 0.25rem" }}>
        <p className="text-[0.65rem] font-semibold uppercase tracking-wider mb-2 flex items-center gap-1" style={{ color: "rgba(16,185,129,0.7)" }}>⚡ TaxBodh thinking...</p>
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
  const [showClientFiles, setShowClientFiles] = useState(false);
  const [guestUsed, setGuestUsed] = useState(0); 
  
  const [isThinking, setIsThinking] = useState(false);
  const [webAccess, setWebAccess] = useState(false);
  const [enableImage, setEnableImage] = useState(false);
  const [outputLength, setOutputLength] = useState("short"); // 'short' or 'long'
  const [attachment, setAttachment] = useState(null); 
  const [localSettings, setLocalSettings] = useState({});
  const [isOnline, setIsOnline] = useState(true);
  const [showScrollButton, setShowScrollButton] = useState(false);
  
  const messagesEndRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  const isGuest = !user;
  const displayCredits = credits ?? userData?.credits ?? null;
  const needsVerification = user && user.providerData?.some((p) => p.providerId === "password") && !user.emailVerified;

  useEffect(() => {
    if (userData?.settings) setLocalSettings(userData.settings);
  }, [userData]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    setIsOnline(navigator.onLine);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleScroll = (e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
    setShowScrollButton(!isAtBottom);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDeleteChat = async (id) => {
    if (!user) return;
    if (!confirm("Are you sure you want to delete this conversation?")) return;
    try {
      await deleteDoc(doc(db, "users", user.uid, "chats", id));
      setChatHistory(prev => prev.filter(c => c.id !== id));
      if (currentChatId === id) {
        setMessages([]);
        setCurrentChatId(null);
      }
    } catch (e) {
      alert("Failed to delete chat.");
    }
  };

  const handleClearMemory = async () => {
    if (!user) return;
    try {
      await setDoc(doc(db, "users", user.uid), { pastSummaries: [] }, { merge: true });
      // Update local state by force reloading userData or similar
      window.location.reload(); 
    } catch (e) {
      alert("Failed to clear memory.");
    }
  };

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
  }, [input, isLoading, user, attachment, isThinking, isGuest, guestUsed, messages, webAccess, outputLength, currentChatId, enableImage]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  if (loading) return null; // basic un-flashy initial load

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: dark ? "#000" : "#F8FAFC" }}>
      {showAuth && <AuthModal dark={dark} onClose={() => setShowAuth(false)} />}
      {showSettings && (
        <SettingsModal 
          dark={dark} 
          onClose={() => setShowSettings(false)} 
          user={user} 
          initialSettings={localSettings} 
          onSettingsUpdated={(s, isMem) => {
            if (isMem) {
              // Deep merge update for memory
              setLocalSettings(prev => ({ ...prev, ...s }));
            } else {
              setLocalSettings(s);
            }
          }} 
          pastSummaries={localSettings.pastSummaries || userData?.pastSummaries || []} 
          onClearMemory={handleClearMemory} 
        />
      )}
      {showPricing && <PricingModal dark={dark} onClose={() => setShowPricing(false)} />}
      {showLeaderboard && <LeaderboardModal dark={dark} onClose={() => setShowLeaderboard(false)} />}
      {showBuy && <BuyCreditsModal dark={dark} onClose={() => setShowBuy(false)} user={user} />}
      {showClientFiles && <ClientFilesModal dark={dark} onClose={() => setShowClientFiles(false)} user={user} />}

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
        onOpenClientFiles={() => setShowClientFiles(true)}
        onOpenLeaderboard={() => setShowLeaderboard(true)}
        chatHistory={chatHistory} 
        onLoadChat={handleLoadChat} 
        onDeleteChat={handleDeleteChat}
        currentChatId={currentChatId} 
        isGuest={isGuest}
      />

      <main className="flex-1 flex flex-col h-[100dvh] lg:ml-[280px] relative z-0 overflow-hidden">

        {needsVerification && <VerificationBanner dark={dark} />}

        <header className="flex flex-col sm:flex-row items-stretch sm:items-center px-4 sm:px-8 py-3 sticky top-0 z-30 shrink-0 gap-3" style={{ background: dark ? "rgba(0,0,0,0.85)" : "rgba(255,255,255,0.95)", backdropFilter: "blur(25px)", borderBottom: `1px solid ${dark ? "rgba(255,255,255,0.08)" : "#E2E8F0"}` }}>
          <div className="flex items-center justify-between w-full sm:w-auto overflow-hidden">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setSidebarOpen(true)} 
                className="lg:hidden w-10 h-10 rounded-xl flex items-center justify-center hover:bg-emerald-500/10 hover:text-emerald-500 transition-all cursor-pointer border border-transparent active:scale-95" 
                style={{ color: dark ? "rgba(255,255,255,0.6)" : "#64748B", background: dark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)" }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M3 12h18M3 6h18M3 18h18"/></svg>
              </button>
              
              <div className="flex flex-col">
                <h2 className="text-[14px] font-black outfit flex items-center gap-2 uppercase tracking-tighter leading-none" style={{ color: dark ? "white" : "#0F172A" }}>
                  TaxBodh 
                  <span className="hidden xs:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[8px] font-black tracking-widest uppercase bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                    AI
                  </span>
                </h2>
                <div className="flex items-center gap-1.5 mt-1">
                  <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500 shadow-[0_0_8px_#10B981] animate-pulse' : 'bg-red-500'}`} />
                  <span className="text-[9px] font-black uppercase tracking-widest opacity-40">{isOnline ? 'Neural Link Active' : 'Offline Mode'}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              {!isGuest && (
                <button onClick={() => setShowBuy(true)} className="flex items-center gap-2 px-3 py-2 rounded-xl font-black border transition-all active:scale-95 bg-amber-500/10 border-amber-500/30 text-amber-600">
                  <Zap size={12} fill="currentColor"/>
                  <span className="text-[10px] outfit">{displayCredits ?? "—"}</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 flex items-center gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 scroll-smooth">
            {!isGuest && (
              <>
                <button 
                  onClick={() => setWebAccess(!webAccess)} 
                  className={`shrink-0 flex flex-col items-center justify-center gap-1 h-14 w-16 sm:w-20 sm:h-10 sm:flex-row sm:px-3 rounded-xl transition-all border-2 ${webAccess ? "bg-blue-500/10 border-blue-500/40 text-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.1)]" : "bg-white/5 border-white/10 text-slate-500 hover:bg-white/10"}`}
                >
                  <ScanSearch size={16} className={webAccess ? "animate-pulse" : ""} />
                  <span className="text-[8px] sm:text-[9px] uppercase font-black tracking-tighter">Web Search</span>
                </button>
                
                <button 
                  onClick={() => setIsThinking(!isThinking)} 
                  className={`shrink-0 flex flex-col items-center justify-center gap-1 h-14 w-16 sm:w-20 sm:h-10 sm:flex-row sm:px-3 rounded-xl transition-all border-2 ${isThinking ? "bg-amber-500/10 border-amber-500/40 text-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.1)]" : "bg-white/5 border-white/10 text-slate-500 hover:bg-white/10"}`}
                >
                  <BrainCircuit size={16} className={isThinking ? "animate-pulse" : ""} />
                  <span className="text-[8px] sm:text-[9px] uppercase font-black tracking-tighter">Deep Reason</span>
                </button>

                <button 
                  onClick={() => setEnableImage(!enableImage)} 
                  className={`shrink-0 flex flex-col items-center justify-center gap-1 h-14 w-16 sm:w-20 sm:h-10 sm:flex-row sm:px-3 rounded-xl transition-all border-2 ${enableImage ? "bg-purple-500/10 border-purple-500/40 text-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.1)]" : "bg-white/5 border-white/10 text-slate-500 hover:bg-white/10"}`}
                >
                  <Sparkles size={16} className={enableImage ? "animate-pulse" : ""} />
                  <span className="text-[8px] sm:text-[9px] uppercase font-black tracking-tighter">Visual AI</span>
                </button>

                <button 
                  onClick={() => setShowLeaderboard(true)} 
                  className={`shrink-0 flex flex-col items-center justify-center gap-1 h-14 w-16 sm:w-20 sm:h-10 sm:flex-row sm:px-3 rounded-xl transition-all border-2 bg-white/5 border-white/10 text-slate-500 hover:bg-white/10`}
                >
                  <Trophy size={16} className="text-amber-500" />
                  <span className="text-[8px] sm:text-[9px] uppercase font-black tracking-tighter">Rankings</span>
                </button>
              </>
            )}
            
            <div className="flex-1" />

            {!isGuest && (
              <div className="hidden lg:flex items-center gap-3">
                <button onClick={() => setShowBuy(true)} className="flex items-center gap-2.5 px-4 py-2 rounded-xl font-black tracking-widest border transition-all hover:scale-105 active:scale-95 bg-amber-500/10 border-amber-500/30 text-amber-600 shadow-lg">
                  <Zap size={14} fill="currentColor"/>
                  <span className="text-xs outfit italic">{displayCredits ?? "—"}</span>
                </button>
              </div>
            )}

            {isGuest && (
              <button onClick={() => setShowAuth(true)} className="shrink-0 text-[10px] px-4 py-2.5 rounded-xl font-black cursor-pointer text-white tracking-widest shadow-xl transition-all hover:translate-y-[-2px] active:translate-y-0 flex items-center gap-2 uppercase outfit italic" style={{ background: "linear-gradient(135deg, #10B981, #059669)" }}>
                Initialize Account
                <Zap size={14} fill="white" className="animate-pulse" />
              </button>
            )}
          </div>
        </header>

        <div 
          className="flex-1 overflow-y-auto px-4 sm:px-8 py-8 pb-4 relative custom-scrollbar" 
          id="chatbox"
          ref={scrollContainerRef}
          onScroll={handleScroll}
        >
          {showScrollButton && (
            <button 
              onClick={scrollToBottom}
              className="fixed bottom-36 right-8 sm:right-12 z-40 w-12 h-12 rounded-3xl bg-emerald-500 text-white shadow-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-90 animate-bounce cursor-pointer border-4 border-white/10"
              title="Jump to latest"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M7 13l5 5 5-5M7 6l5 5 5-5"/></svg>
            </button>
          )}
          <div className="max-w-3xl mx-auto flex flex-col min-h-full">
            {messages.length === 0 ? <EmptyState dark={dark} isGuest={isGuest} /> : (
              <div className="mt-auto flex flex-col justify-end min-h-full">
                {messages.map((msg, i) => <MessageBubble key={i} message={msg} dark={dark} user={user} onRetry={() => {
                  if (i === messages.length - 1 && msg.role === "assistant") {
                     const popped = messages.slice(0, -1);
                     const lastUserMessage = popped[popped.length - 1];
                     if (lastUserMessage) {
                       setMessages(popped.slice(0, -1));
                       setInput(lastUserMessage.content);
                       if (lastUserMessage.attachment) setAttachment(lastUserMessage.attachment);
                     }
                  }
                }} />)}
                {isLoading && (
                  <div className="space-y-6">
                    <TypingIndicator dark={dark} />
                    <SkeletonMessage dark={dark} />
                  </div>
                )}
                <div ref={messagesEndRef} className="h-8" />
              </div>
            )}
          </div>
        </div>

        {isGuest && guestUsed >= GUEST_FREE_LIMIT && messages.length > 0 && (
          <div className="mx-6 mb-4 p-5 rounded-3xl text-center relative overflow-hidden group shadow-2xl" style={{ background: "linear-gradient(135deg, rgba(16,185,129,0.1), rgba(5,150,105,0.15))", border: `2px dashed rgba(16,185,129,0.3)` }}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl rounded-full"></div>
            <p className="text-[11px] font-black uppercase tracking-[0.2em] mb-4 relative z-10" style={{ color: dark ? "#34D399" : "#065F46" }}>Neural sequence exhausted.</p>
            <p className="text-sm font-bold mb-5 relative z-10 opacity-70">Register now to receive your <strong>100 Resource Units</strong> and secure expert tax consultations.</p>
            <button onClick={() => setShowAuth(true)} className="px-8 py-3.5 rounded-2xl text-white text-xs font-black uppercase tracking-[0.3em] cursor-pointer relative z-10 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-emerald-500/20" style={{ background: "linear-gradient(135deg, #10B981, #059669)" }}>Initialize Security Account</button>
          </div>
        )}

        <div className="shrink-0 px-4 sm:px-8 py-6 pt-2 relative z-10" style={{ background: dark ? "rgba(0,0,0,0.6)" : "rgba(255,255,255,0.7)", backdropFilter: "blur(30px)" }}>
          <div className="max-w-3xl mx-auto relative">
            {!isOnline && (
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-red-500 text-white text-[9px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-2xl animate-pulse whitespace-nowrap">
                  No Connection — Input Disabled
                </div>
            )}
            {attachment && (
              <div className="absolute -top-14 left-0 flex justify-start z-10 animate-in fade-in slide-in-from-bottom-4 duration-300">
                <div className="flex items-center gap-3 px-4 py-2 rounded-2xl shadow-2xl text-[10px] font-bold border-2 bg-white dark:bg-[#0a0a0a] border-emerald-500 text-slate-800 dark:text-slate-200">
                  <span className="text-emerald-500">📁</span><span className="max-w-[200px] truncate">{attachment.name}</span><button onClick={() => setAttachment(null)} className="ml-3 w-6 h-6 rounded-xl flex items-center justify-center hover:bg-red-500/10 cursor-pointer text-red-500 transition-colors">✕</button>
                </div>
              </div>
            )}

            <div className={`flex items-end gap-2 sm:gap-3 rounded-[2rem] sm:rounded-4xl p-2 sm:p-3 transition-all relative z-40 ${!isOnline ? 'opacity-50' : ''} bg-white dark:bg-[#1a1a1a] border ${attachment ? 'border-emerald-500' : 'border-slate-200 dark:border-white/10'} shadow-[0_20px_50px_-15px_rgba(0,0,0,0.15)] dark:shadow-black/60`}>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".pdf,.png,.jpg,.jpeg,.csv,.xlsx,.txt" />
              <button 
                onClick={(e) => { 
                  if (isGuest) { e.preventDefault(); setShowAuth(true); } 
                  else if (isOnline) fileInputRef.current?.click(); 
                }} 
                className={`w-11 h-11 sm:w-12 sm:h-12 rounded-[1.2rem] flex items-center justify-center cursor-pointer shrink-0 transition-all ${attachment ? 'bg-emerald-500 text-white shadow-lg' : 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10'}`}
                title="Attach Document"
              >
                <div className="relative">
                  <PlusCircle size={22} className={attachment ? "" : "opacity-80"} />
                  {attachment && <div className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full border-2 border-emerald-500" />}
                </div>
              </button>

              <div className="flex-1 relative min-w-0">
                <input 
                  ref={inputRef} 
                  type="text" 
                  value={input} 
                  onChange={(e) => setInput(e.target.value)} 
                  onKeyDown={handleKeyDown} 
                  onFocus={() => {
                    // Force scroll to bottom on small devices when keyboard pops up
                    if (window.innerWidth < 640) setTimeout(scrollToBottom, 300);
                  }}
                  placeholder={attachment ? "Analyze document..." : "Ask TaxBodh..."} 
                  disabled={isLoading || !isOnline} 
                  className="w-full bg-transparent border-none outline-none text-base py-2.5 sm:py-3 px-1 disabled:opacity-40 font-medium outfit text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-white/20" 
                />
              </div>
              
              <div className="flex items-center gap-4 shrink-0 pb-1 pr-1">
                {(!isGuest && (input.trim() || attachment)) && (
                  <div className="text-right hidden sm:block">
                    <p className="text-[8px] font-black tracking-widest uppercase opacity-30 mb-0.5">Payload Cost</p>
                    <p className="text-[11px] font-black outfit text-amber-500 flex items-center justify-end gap-1">⚡ {isThinking ? "25" : (attachment ? "15" : "5")}</p>
                  </div>
                )}
                <button 
                  onClick={() => { if (isGuest && guestUsed >= GUEST_FREE_LIMIT) setShowAuth(true); else handleSend(); }} 
                  className={`w-14 h-12 rounded-[1.25rem] flex items-center justify-center text-white transition-all shadow-xl bg-emerald-500 shadow-[0_10px_25px_-5px_rgba(16,185,129,0.3)] ${((input.trim() || attachment) && !isLoading) ? 'scale-100 hover:scale-[1.08] active:scale-95 cursor-pointer opacity-100' : 'cursor-default opacity-80'}`} 
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
                  ) : (
                    <div className="flex items-center gap-2">
                       <Send size={20} className={((input.trim() || attachment) && !isLoading) ? "-translate-x-px translate-y-px" : "opacity-50"} />
                    </div>
                  )}
                </button>
              </div>
            </div>
            
            <p className="text-[9px] font-black text-center mt-5 uppercase tracking-[0.2em] opacity-20" style={{ color: dark ? "white" : "black" }}>
              {isGuest ? "Verify session for high-priority computation." : "System Warning: Generative AI may produce halluncinations. Professional consultation advised."}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
