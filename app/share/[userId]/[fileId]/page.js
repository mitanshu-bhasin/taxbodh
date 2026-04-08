"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { 
  File, Download, ShieldCheck, AlertCircle, 
  Loader2, Zap, Clock, HardDrive 
} from "lucide-react";

export default function SharePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dark, setDark] = useState(true);

  const userId = params.userId;
  const fileId = params.fileId;
  const token = searchParams.get("t");

  useEffect(() => {
    // Determine initial dark mode without triggering cascading render
    const saved = typeof window !== 'undefined' ? localStorage.getItem("taxbodh-theme") : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved === "light") setDark(false);

    const fetchFile = async () => {
      if (!userId || !fileId || !token) {
        setError("Invalid link or missing share token.");
        setLoading(false);
        return;
      }

      try {
        const docRef = doc(db, "users", userId, "clientFiles", fileId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.shareToken === token) {
            setFile(data);
          } else {
            setError("Unauthorized access. This link may have expired or is invalid.");
          }
        } else {
          setError("File not found. It may have been deleted.");
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setError("Failed to verify secure link. Please try again.");
      }
      setLoading(false);
    };

    fetchFile();
  }, [userId, fileId, token]);

  const formatSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div 
      className={`min-h-screen flex flex-col items-center justify-center p-6 transition-colors duration-500 ${dark ? "bg-[#050505] text-white" : "bg-slate-50 text-slate-900"}`}
      style={{
        backgroundImage: dark 
          ? "radial-gradient(circle at 50% 0%, rgba(16,185,129,0.1) 0%, transparent 50%)" 
          : "radial-gradient(circle at 50% 0%, rgba(16,185,129,0.05) 0%, transparent 50%)"
      }}
    >
      <div className="mb-12 flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-[0_8px_16px_rgba(16,185,129,0.3)]">
          <Zap size={22} fill="currentColor"/>
        </div>
        <h1 className="text-2xl font-black tracking-tighter uppercase italic">TaxBodh<span className="text-emerald-500">.ai</span></h1>
      </div>

      <div 
        className="w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl border relative overflow-hidden animate-in fade-in zoom-in duration-500"
        style={{ 
          background: dark ? "rgba(10,10,10,0.8)" : "rgba(255,255,255,0.8)",
          borderColor: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)",
          backdropFilter: "blur(20px)"
        }}
      >
        {loading ? (
          <div className="flex flex-col items-center py-12">
            <Loader2 size={48} className="text-emerald-500 animate-spin mb-6" />
            <p className="text-xs font-black uppercase tracking-[0.3em] opacity-40">Verifying Secure Access...</p>
          </div>
        ) : error ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mx-auto mb-6">
              <AlertCircle size={32} />
            </div>
            <h2 className="text-xl font-bold mb-3">Security Error</h2>
            <p className="text-sm opacity-50 mb-8 leading-relaxed max-w-[280px] mx-auto">{error}</p>
            <button 
              onClick={() => window.location.href = "/"}
              className="px-8 py-3 rounded-xl bg-emerald-500/10 text-emerald-500 font-bold text-xs uppercase tracking-widest hover:bg-emerald-500/20 transition-all"
            >
              Back to Home
            </button>
          </div>
        ) : (
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-8">
               <div className="px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 flex items-center gap-2 shadow-sm">
                 <ShieldCheck size={11} /> End-to-End Encrypted
               </div>
            </div>

            <div className="flex flex-col items-center mb-10">
              <div className="w-24 h-24 rounded-[2rem] bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-6 shadow-inner ring-1 ring-white/5">
                <File size={48} strokeWidth={1.5} />
              </div>
              <h2 className="text-2xl font-black tracking-tight text-center mb-2">{file.name}</h2>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">Tax Document • Shared via Client Files</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-10">
               <div className="p-4 rounded-3xl border bg-black/5 dark:bg-white/5" style={{ borderColor: dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)" }}>
                  <p className="text-[9px] font-black uppercase tracking-widest opacity-30 mb-2">File Size</p>
                  <p className="text-sm font-bold flex items-center gap-2"><HardDrive size={14} className="opacity-50" /> {formatSize(file.size)}</p>
               </div>
               <div className="p-4 rounded-3xl border bg-black/5 dark:bg-white/5" style={{ borderColor: dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.03)" }}>
                  <p className="text-[9px] font-black uppercase tracking-widest opacity-30 mb-2">Uploaded On</p>
                  <p className="text-sm font-bold flex items-center gap-2"><Clock size={14} className="opacity-50" /> {file.createdAt?.toDate ? file.createdAt.toDate().toLocaleDateString() : "Recently"}</p>
               </div>
            </div>

            <a 
              href={file.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              download={file.name}
              className="w-full h-16 rounded-2xl bg-emerald-500 text-white font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-emerald-500/25 transition-all hover:translate-y-[-2px] hover:shadow-emerald-500/40 active:translate-y-0 active:scale-95"
            >
              Download Securely <Download size={20} />
            </a>

            <div className="mt-8 pt-8 border-t border-white/5 flex items-center justify-center gap-3">
               <p className="text-[10px] font-bold opacity-30 uppercase tracking-tighter">Powered by TaxBodh Secure Vault</p>
            </div>
          </div>
        )}
      </div>

      <p className="mt-12 text-[10px] font-black tracking-[0.4em] opacity-20 uppercase">Trusted by 10,000+ Indian Taxpayers</p>
    </div>
  );
}
