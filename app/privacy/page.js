import Link from "next/link";
import { ShieldCheck, Lock, Eye, FileText, ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-mesh bg-white dark:bg-black text-slate-800 dark:text-slate-200 transition-colors selection:bg-emerald-500/20">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border dark:border-dark-border px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group transition-transform hover:-translate-x-1">
          <ArrowLeft size={18} className="text-emerald-500" />
          <span className="text-sm font-bold tracking-tight">Return Home</span>
        </Link>
        <div className="flex items-center gap-2">
          <ShieldCheck size={20} className="text-emerald-500" />
          <span className="text-lg font-black tracking-tighter uppercase italic dark:text-white">TaxBodh<span className="text-emerald-500">.ai</span></span>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-4xl mx-auto pt-32 pb-24 px-6 md:px-12 animate-fade-in-up">
        <header className="mb-16 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-6 border border-emerald-500/20">
            <Lock size={12} /> Data Intelligence Protocol
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight dark:text-white mb-6">
            Privacy <span className="text-emerald-500">Policy</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Last Revitalized: April 2026 • Version 2.5</p>
        </header>

        <div className="space-y-12">
          <section className="glass p-8 rounded-3xl border border-border dark:border-dark-border shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                <FileText size={24} />
              </div>
              <h2 className="text-2xl font-black tracking-tight dark:text-white">1. Information Architecture</h2>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[0.95rem]">
              TaxBodh aggregates minimal biometric and identification data. When you authenticate via Google, we synchronize your unique identifier, email, and name to create a personalized secure workspace. Your chat history is cryptographically associated with your account to maintain continuity of your tax intelligence.
            </p>
          </section>

          <section className="glass p-8 rounded-3xl border border-border dark:border-dark-border shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                <Eye size={24} />
              </div>
              <h2 className="text-2xl font-black tracking-tight dark:text-white">2. Intelligence Processing</h2>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[0.95rem] mb-4">
              Our AI models analyze inputs to synthesize high-accuracy responses based on the Indian Income Tax Act 2025. This data flow is ephemeral and strictly utilized for inference.
            </p>
            <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20">
              <p className="text-[0.85rem] text-amber-700 dark:text-amber-500 font-bold leading-relaxed italic">
                Pro Tip: We do not license your conversation logs to third-party datasets. Your strategic tax queries remain your competitive advantage.
              </p>
            </div>
          </section>

          <section className="glass p-8 rounded-3xl border border-border dark:border-dark-border shadow-sm hover:shadow-md transition-shadow bg-linear-to-br from-emerald-500/5 to-transparent">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 flex items-center justify-center text-emerald-600">
                <ShieldCheck size={24} />
              </div>
              <h2 className="text-2xl font-black tracking-tight dark:text-white">3. Security Protocals</h2>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[0.95rem]">
              All data transmission is secured via industry-standard SSL/TLS encryption. Databases are hosted in multi-zone regions with automated redundancy to ensure your tax data is both safe and persistently accessible.
            </p>
          </section>

          <section className="pt-8 border-t border-border dark:border-dark-border text-center">
            <h3 className="text-lg font-bold mb-4 dark:text-white">Ready to continue?</h3>
            <Link href="/chat" className="inline-flex items-center justify-center px-8 py-3.5 rounded-2xl bg-emerald-500 text-white font-black text-sm uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:scale-[1.02] active:scale-95 transition-all">
              Go to Chat Interface
            </Link>
          </section>
        </div>
      </main>

      <footer className="py-12 border-t border-border dark:border-dark-border bg-slate-50 dark:bg-dark-bg-secondary text-center">
        <p className="text-xs text-slate-400 font-bold tracking-widest uppercase mb-2">© 2026 TaxBodh.com — All Rights Reserved</p>
        <p className="text-[10px] text-slate-400">Official Indian Tax Intelligence Platform</p>
      </footer>
    </div>
  );
}
