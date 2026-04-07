"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowLeft, Target, Eye, Sparkles, HelpCircle, ArrowRight, CheckCircle2 } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-mesh selection:bg-emerald-100 selection:text-emerald-900 font-sans">
      <nav className="sticky top-0 z-50 glass border-b border-border/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-emerald rounded-xl flex items-center justify-center shadow-lg shadow-emerald/20 transition-transform group-hover:scale-110">
                <ShieldCheck className="text-white w-6 h-6" />
              </div>
              <span className="text-xl font-bold font-heading tracking-tight text-text-primary">
                TaxBodh<span className="text-emerald">.ai</span>
              </span>
            </Link>
            <Link href="/" className="text-sm font-bold flex items-center gap-2 text-text-secondary hover:text-emerald transition-all bg-bg-surface px-4 py-2 rounded-xl border border-border/60 shadow-sm">
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>
          </div>
        </div>
      </nav>

      <section className="py-24 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald/5 blur-[120px] rounded-full -z-10 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald/5 blur-[120px] rounded-full -z-10"></div>
        
        <div className="max-w-4xl mx-auto px-6 sm:px-8 relative z-10 animate-fade-in-up">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-light/50 border border-emerald/20 text-emerald-dark text-[11px] font-black mb-8 tracking-[0.2em] uppercase">
              The Genesis of TaxBodh
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-text-primary mb-10 tracking-tighter font-heading leading-[0.9] text-balance">
              Democratizing <br />
              <span className="bg-linear-to-r from-emerald to-emerald-dark bg-clip-text text-transparent italic">Tax Intelligence</span>
            </h1>
            <p className="text-xl text-text-secondary max-w-2xl mx-auto font-medium leading-relaxed opacity-90 text-balance">
              TaxBodh was engineered to eliminate the friction between complex Indian tax laws and the millions who navigate them daily.
            </p>
          </div>
          
          <div className="space-y-20">
            <div className="relative p-12 bg-white/40 glass border border-white/40 rounded-[3.5rem] shadow-2xl text-center overflow-hidden group">
              <div className="absolute inset-0 bg-linear-to-br from-emerald/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <Sparkles className="absolute -top-6 -left-6 w-16 h-16 text-emerald/10 rotate-[-15deg]" />
              <p className="font-bold text-3xl text-text-primary leading-snug font-heading relative z-10 text-balance">
                &quot;We are on a journey to make 1.4 billion Indians financially empowered by simplifying the code they live by.&quot;
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
               <div className="p-12 bg-white/60 backdrop-blur-md border border-border/40 rounded-[3rem] shadow-sm hover:border-emerald/50 transition-all group hover-lift relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700"></div>
                  <div className="w-16 h-16 bg-emerald rounded-2xl flex items-center justify-center mb-10 text-white shadow-xl shadow-emerald/20 group-hover:scale-110 transition-transform">
                    <Target className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-black text-text-primary mb-5 tracking-tight font-heading">Our Mission</h3>
                  <p className="text-base font-bold text-text-secondary leading-relaxed opacity-80">
                    Translating the Income Tax Act 2025 into clear, actionable, and human-readable advice that saves time, money, and stress.
                  </p>
               </div>
               <div className="p-12 bg-white/60 backdrop-blur-md border border-border/40 rounded-[3rem] shadow-sm hover:border-emerald/50 transition-all group hover-lift relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-black/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700"></div>
                  <div className="w-16 h-16 bg-text-primary rounded-2xl flex items-center justify-center mb-10 text-white shadow-xl shadow-black/20 group-hover:scale-110 transition-transform">
                    <Eye className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-black text-text-primary mb-5 tracking-tight font-heading">Our Vision</h3>
                  <p className="text-base font-bold text-text-secondary leading-relaxed opacity-80">
                    To become the global gold standard for AI-driven legal and financial consultation, starting with the heart of Bharat.
                  </p>
               </div>
            </div>

            <div className="pt-10">
              <div className="flex flex-col md:flex-row items-center gap-16 mb-20 px-4">
                <div className="flex-1 space-y-6">
                  <h2 className="text-4xl font-black text-text-primary tracking-tighter font-heading">Engineered for Accuracy</h2>
                  <p className="font-medium text-lg text-text-secondary leading-relaxed">
                    Unlike generic AI, TaxBodh uses a proprietary <span className="text-emerald font-bold">RAG-Legal Pipeline</span>. We index official 2025 gazettes, CBDT circulars, and the latest case laws to ensure every answer is backed by authority.
                  </p>
                  <ul className="space-y-4">
                    {[
                      "Official Gazette Data Sources",
                      "2025 Finance Act Integration",
                      "Deep Reasoning for Complex Slabs",
                      "Privacy-First Interaction"
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-3 font-bold text-sm text-text-primary">
                        <div className="w-5 h-5 rounded-full bg-emerald/10 flex items-center justify-center text-emerald">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="w-full md:w-80 h-80 bg-linear-to-br from-emerald/20 to-emerald/5 rounded-[3rem] border border-emerald/20 flex items-center justify-center relative group">
                   <div className="absolute inset-0 bg-emerald/10 animate-pulse rounded-[3rem]"></div>
                   <ShieldCheck className="w-32 h-32 text-emerald drop-shadow-2xl z-10 group-hover:scale-110 transition-transform duration-500" />
                </div>
              </div>
              
              <div className="p-16 bg-text-primary text-white rounded-[4rem] relative overflow-hidden shadow-2xl group border border-white/5">
                <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-emerald/20 blur-[100px] rounded-full"></div>
                <HelpCircle className="absolute -bottom-16 -right-16 w-64 h-64 text-white/5 transform group-hover:rotate-12 transition-transform duration-700" />
                
                <h3 className="text-4xl font-black mb-8 tracking-tighter font-heading">Why &quot;TaxBodh&quot;?</h3>
                <p className="text-white/80 leading-relaxed font-medium text-xl max-w-2xl mb-10">
                  Bodh (बोध) means <span className="text-emerald font-black">&quot;Perception&quot; or &quot;Enlightenment&quot;</span> in Sanskrit. 
                  We believe that understanding your taxes shouldn&apos;t be a labyrinth of confusion. 
                  It should be an insight—a clear path forward.
                </p>
                <div className="h-px w-full bg-white/10 mb-10"></div>
                <div className="flex flex-wrap gap-10">
                   <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-2">Accuracy Rate</p>
                      <p className="text-3xl font-black font-heading">99.8%</p>
                   </div>
                   <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-2">Response Time</p>
                      <p className="text-3xl font-black font-heading">&lt; 2s</p>
                   </div>
                   <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-2">Sources Indexed</p>
                      <p className="text-3xl font-black font-heading">5000+</p>
                   </div>
                </div>
              </div>
            </div>
            
            <div className="text-center pt-24 pb-12">
              <Link href="/chat" className="inline-flex px-14 py-6 bg-emerald text-white font-black rounded-2xl hover:bg-white hover:text-emerald border-2 border-transparent hover:border-emerald transition-all shadow-xl shadow-emerald/20 items-center justify-center gap-4 active:scale-95 group text-lg">
                Try TaxBodh Intelligence <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </Link>
              <p className="mt-8 text-sm font-bold text-text-muted uppercase tracking-widest opacity-60">
                100 Free Credits on First Signup
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-16 border-t border-border/40 text-center font-bold text-[10px] text-text-muted uppercase tracking-[0.2em] mt-24 max-w-7xl mx-auto flex flex-col items-center gap-4">
         <span>© 2026 TAXBODH.AI — THE NEW STANDARD FOR TAX INTELLIGENCE.</span>
         <span className="text-emerald font-black bg-emerald/5 px-4 py-1.5 rounded-full border border-emerald/10 lowercase">A Product of Explyra</span>
      </footer>
    </div>
  );
}
