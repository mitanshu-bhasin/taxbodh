"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Mail, MessageCircle, Send, Globe, ArrowLeft, CheckCircle2, ArrowRight } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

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
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald/5 blur-[120px] rounded-full -z-10 text-emerald animate-pulse delay-700"></div>
        
        <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10 animate-fade-in-up">
          <div className="text-center mb-24">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-light/50 border border-emerald/20 text-emerald-dark text-[11px] font-black mb-8 tracking-[0.2em] uppercase">
              Get in Touch
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-text-primary mb-10 tracking-tighter font-heading leading-[0.9] text-balance">
              Let&apos;s Start a <br />
              <span className="bg-linear-to-r from-emerald to-emerald-dark bg-clip-text text-transparent italic">Conversation</span>
            </h1>
            <p className="text-xl text-text-secondary max-w-xl mx-auto font-medium leading-relaxed opacity-90 text-balance">
              Need credit assistance, enterprise licensing, or have a complex tax scenario? Our specialists are standing by.
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-16 items-start">
            <div className="lg:col-span-2 space-y-10">
              <div className="group p-10 bg-white/60 backdrop-blur-md border border-border/40 rounded-[3rem] shadow-sm hover:border-emerald/50 transition-all hover-lift relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700"></div>
                <div className="w-16 h-16 bg-emerald/10 text-emerald rounded-2xl flex items-center justify-center mb-10 group-hover:bg-emerald group-hover:text-white transition-all shadow-xl shadow-emerald/5 relative z-10">
                  <Mail className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black text-text-primary mb-5 tracking-tight font-heading relative z-10">Support Desk</h3>
                <p className="text-base font-bold text-text-secondary mb-8 leading-relaxed opacity-70 relative z-10">Our global command center for all account and technical inquiries.</p>
                <a href="mailto:support@taxbodh.com" className="inline-flex items-center gap-3 text-emerald font-black hover:translate-x-2 transition-transform relative z-10 group/link">
                  support@taxbodh.com <ArrowRight className="w-5 h-5 group-hover/link:translate-x-1 transition-transform" />
                </a>
              </div>
              
              <div className="group p-10 bg-white/60 backdrop-blur-md border border-border/40 rounded-[3rem] shadow-sm hover:border-emerald/50 transition-all hover-lift relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700"></div>
                <div className="w-16 h-16 bg-emerald/10 text-emerald rounded-2xl flex items-center justify-center mb-10 group-hover:bg-emerald group-hover:text-white transition-all shadow-xl shadow-emerald/5 relative z-10">
                  <MessageCircle className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black text-text-primary mb-5 tracking-tight font-heading relative z-10">Direct WhatsApp</h3>
                <p className="text-base font-bold text-text-secondary mb-8 leading-relaxed opacity-70 relative z-10">Instant line for credit top-ups, activation issues, and business queries.</p>
                <a href="https://wa.me/taxbodh" className="inline-flex items-center gap-3 text-emerald font-black hover:translate-x-2 transition-transform relative z-10 group/link">
                  Secure Chat on WhatsApp <ArrowRight className="w-5 h-5 group-hover/link:translate-x-1 transition-transform" />
                </a>
              </div>
              
              <div className="flex items-center gap-5 px-10 py-8 bg-text-primary text-white rounded-4xl shadow-2xl border border-white/5 group hover:bg-emerald transition-colors duration-500">
                 <Globe className="w-10 h-10 text-emerald group-hover:text-white transition-colors" />
                 <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-1">HQ Operations</p>
                    <p className="text-sm font-bold leading-relaxed">New Delhi, India — Serving the Global Indian Diaspora.</p>
                 </div>
              </div>
            </div>

            <div className="lg:col-span-3 bg-white p-12 md:p-16 rounded-[4rem] border border-border/60 shadow-[0_60px_100px_-20px_rgba(0,0,0,0.08)] relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald/5 blur-[80px] -mr-32 -mt-32"></div>
              {submitted ? (
                 <div className="flex flex-col items-center justify-center py-20 text-center space-y-8 animate-fade-in-scale">
                    <div className="w-28 h-28 bg-emerald/10 text-emerald rounded-full flex items-center justify-center mb-6 shadow-2xl shadow-emerald/10">
                       <CheckCircle2 className="w-14 h-14 stroke-[2.5px] animate-bounce-subtle" />
                    </div>
                    <h3 className="text-5xl font-black text-text-primary tracking-tighter font-heading">Message Dispatched</h3>
                    <p className="text-xl text-text-secondary font-medium leading-relaxed max-w-sm opacity-80">Our specialists have received your signal. Expect a response within 24 business hours.</p>
                    <button 
                      onClick={() => setSubmitted(false)}
                      className="mt-10 px-12 py-5 bg-text-primary text-white rounded-2xl font-black hover:bg-emerald transition-all shadow-xl shadow-black/10 active:scale-95"
                    >
                      Send Another Message
                    </button>
                 </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-12 relative z-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                     <div className="space-y-4">
                        <label className="text-[10px] font-black text-text-primary uppercase tracking-[0.2em] ml-2 opacity-60">Identity</label>
                        <input 
                           required
                           type="text" 
                           placeholder="Full Name"
                           className="w-full px-8 py-6 bg-linear-to-b from-bg-surface to-transparent border border-border/40 rounded-3xl focus:bg-white focus:border-emerald/50 focus:ring-8 focus:ring-emerald/5 outline-none transition-all placeholder:text-text-muted/60 font-bold text-base shadow-sm"
                        />
                     </div>
                     <div className="space-y-4">
                        <label className="text-[10px] font-black text-text-primary uppercase tracking-[0.2em] ml-2 opacity-60">Digital Address</label>
                        <input 
                           required
                           type="email" 
                           placeholder="email@example.com"
                           className="w-full px-8 py-6 bg-linear-to-b from-bg-surface to-transparent border border-border/40 rounded-3xl focus:bg-white focus:border-emerald/50 focus:ring-8 focus:ring-emerald/5 outline-none transition-all placeholder:text-text-muted/60 font-bold text-base shadow-sm"
                        />
                     </div>
                  </div>
                  
                  <div className="space-y-4">
                     <label className="text-[10px] font-black text-text-primary uppercase tracking-[0.2em] ml-2 opacity-60">Enquiry Vector</label>
                     <div className="relative">
                        <select className="w-full px-8 py-6 bg-linear-to-b from-bg-surface to-transparent border border-border/40 rounded-3xl focus:bg-white focus:border-emerald/50 focus:ring-8 focus:ring-emerald/5 outline-none transition-all font-bold text-base appearance-none shadow-sm cursor-pointer">
                           <option>Credit Purchase & Scaling</option>
                           <option>Technical Infrastructure Help</option>
                           <option>Corporate Partnership</option>
                           <option>Other / General Query</option>
                        </select>
                        <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none opacity-40">
                           <ArrowRight className="w-5 h-5 rotate-90" />
                        </div>
                     </div>
                  </div>
                  
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-text-primary uppercase tracking-[0.2em] ml-2 opacity-60">Message Core</label>
                    <textarea 
                      required
                      rows={5}
                      placeholder="Describe your requirement in detail..."
                      className="w-full px-8 py-6 bg-linear-to-b from-bg-surface to-transparent border border-border/40 rounded-4xl focus:bg-white focus:border-emerald/50 focus:ring-8 focus:ring-emerald/5 outline-none transition-all placeholder:text-text-muted/60 font-bold text-base resize-none shadow-sm"
                    />
                  </div>
                  
                  <button 
                    type="submit"
                    className="w-full py-7 bg-text-primary text-white rounded-4xl font-black text-xl flex items-center justify-center gap-4 hover:bg-emerald transition-all shadow-[0_40px_80px_-15px_rgba(0,0,0,0.2)] hover:shadow-emerald/20 active:scale-[0.98] group"
                  >
                    Transmit Dispatches <Send className="w-6 h-6 group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform duration-500" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="py-16 border-t border-border/40 text-center font-bold text-[10px] text-text-muted uppercase tracking-[0.2em] mt-24 max-w-7xl mx-auto flex flex-col items-center gap-4">
         <span>© 2026 TAXBODH.AI — RELIABLE, INSTANT, AUTHORITATIVE.</span>
         <span className="text-emerald font-black bg-emerald/5 px-4 py-1.5 rounded-full border border-emerald/10 lowercase">A Product of Explyra</span>
      </footer>
    </div>
  );
}
