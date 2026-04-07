import Link from "next/link";
import { Scale, ShieldAlert, Gavel, HelpCircle, ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-mesh bg-white dark:bg-black text-slate-800 dark:text-slate-200 transition-colors selection:bg-emerald-500/20">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-border dark:border-dark-border px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group transition-transform hover:-translate-x-1">
          <ArrowLeft size={18} className="text-emerald-500" />
          <span className="text-sm font-bold tracking-tight">Return Home</span>
        </Link>
        <div className="flex items-center gap-2">
          <Scale size={20} className="text-emerald-500" />
          <span className="text-lg font-black tracking-tighter uppercase italic dark:text-white">TaxBodh<span className="text-emerald-500">.ai</span></span>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-4xl mx-auto pt-32 pb-24 px-6 md:px-12 animate-fade-in-up">
        <header className="mb-16 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-6 border border-emerald-500/20">
            <Gavel size={12} /> Jurisdictional Operations
          </div>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight dark:text-white mb-6">
            Terms of <span className="text-emerald-500">Service</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Last Update: April 2026 • Legal Framework v3.0</p>
        </header>

        <div className="space-y-12">
          <section className="glass p-8 rounded-3xl border border-border dark:border-dark-border shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                <Scale size={24} />
              </div>
              <h2 className="text-2xl font-black tracking-tight dark:text-white">1. Service Acceptance</h2>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[0.95rem]">
              By engaging with the TaxBodh ecosystem, you acknowledge and agree to abide by these Terms of Service. This constitutes a legally binding agreement between you (&quot;The User&quot;) and TaxBodh AI Core.
            </p>
          </section>

          <section className="glass p-8 rounded-3xl border border-border dark:border-dark-border shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                <HelpCircle size={24} />
              </div>
              <h2 className="text-2xl font-black tracking-tight dark:text-white">2. Intelligence Scope</h2>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[0.95rem]">
              TaxBodh provides an AI-augmented interface for navigating the complexities of the Indian Income Tax Act 2025 and IT Rules 2026. This service is designed for informational synthesis and educational exploration only.
            </p>
          </section>

          <section className="glass p-8 rounded-3xl border border-red-500/30 bg-red-500/5 shadow-xl transition-shadow scale-[1.02]">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-red-500/20 flex items-center justify-center text-red-600">
                <ShieldAlert size={24} />
              </div>
              <h2 className="text-2xl font-black tracking-tight text-red-600 dark:text-red-500">3. Critical Disclaimer</h2>
            </div>
            <div className="space-y-4">
              <p className="text-slate-700 dark:text-slate-300 font-bold leading-relaxed text-[1rem]">
                NO ADVISORY STANDING. TaxBodh operations are powered by Large Language Models (LLMs). While highly advanced, AI systems are prone to &quot;hallucinations&quot; or outdated info.
              </p>
              <div className="p-5 rounded-2xl bg-white/50 dark:bg-black/50 border border-red-500/20">
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[0.9rem]">
                  The generated content carries <strong>zero legal authority</strong>. By using this platform, you explicitly waive any right to hold TaxBodh or its developers liable for financial discrepancies, legal issues, or tax liabilities resulting from reliance on AI responses. <strong>Consult a human Chartered Accountant (CA) for final decisions.</strong>
                </p>
              </div>
            </div>
          </section>

          <section className="pt-8 border-t border-border dark:border-dark-border text-center">
            <h3 className="text-lg font-bold mb-4 dark:text-white">Compliance complete?</h3>
            <Link href="/chat" className="inline-flex items-center justify-center px-8 py-3.5 rounded-2xl bg-emerald-500 text-white font-black text-sm uppercase tracking-widest shadow-xl shadow-emerald-500/20 hover:scale-[1.02] active:scale-95 transition-all">
              Initialize System
            </Link>
          </section>
        </div>
      </main>

      <footer className="py-12 border-t border-border dark:border-dark-border bg-slate-50 dark:bg-dark-bg-secondary text-center">
        <p className="text-xs text-slate-400 font-bold tracking-widest uppercase mb-2">© 2026 TaxBodh.com — Universal Compliance Protocol</p>
        <p className="text-[10px] text-slate-400">Jurisdiction: New Delhi • Indian Tax Act 2025 Verified</p>
      </footer>
    </div>
  );
}
