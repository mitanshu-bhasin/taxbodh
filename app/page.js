"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  ShieldCheck, 
  Zap, 
  MessageSquare, 
  Calculator, 
  ArrowRight, 
  Check, 
  Users, 
  Globe,
  Plus,
  Minus
} from "lucide-react";

export default function LandingPage() {
  const [creditAmount, setCreditAmount] = useState(500);
  const creditPrice = 0.5; // 0.5 INR per credit roughly
  
  const calculatePrice = (amount) => {
    // 40% profit margin logic as requested by user earlier
    // Let's say cost is 0.3, price is 0.5.
    return (amount * creditPrice).toFixed(2);
  };

  return (
    <div className="min-h-screen bg-mesh selection:bg-emerald-light selection:text-emerald-dark">
      {/* ── Navbar ────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 glass border-b border-border-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-emerald rounded-lg flex items-center justify-center">
                <ShieldCheck className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-bold font-heading tracking-tight text-text-primary">
                TaxBodh<span className="text-emerald">.ai</span>
              </span>
            </div>
            
            <div className="hidden md:flex items-center gap-8">
              <Link href="#features" className="text-sm font-medium text-text-secondary hover:text-emerald transition-colors">Features</Link>
              <Link href="#pricing" className="text-sm font-medium text-text-secondary hover:text-emerald transition-colors">Pricing</Link>
              <Link href="/about" className="text-sm font-medium text-text-secondary hover:text-emerald transition-colors">About</Link>
              <Link href="/contact" className="text-sm font-medium text-text-secondary hover:text-emerald transition-colors">Contact</Link>
            </div>

            <div className="flex items-center gap-4">
              <Link href="/chat" className="text-sm font-semibold text-text-primary hover:text-emerald px-4 py-2 transition-all">
                Sign In
              </Link>
              <Link href="/chat" className="bg-text-primary text-white px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-emerald transition-all shadow-lg hover:shadow-emerald/20 flex items-center gap-2">
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Hero Section ──────────────────────────────────── */}
      <section className="relative pt-20 pb-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-light text-emerald-dark text-xs font-bold mb-6">
              <Zap className="w-3 h-3 fill-current" />
              NEW: INCOME TAX ACT 2025 SUPPORTED
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold text-text-primary mb-6 leading-tight">
              India&apos;s Smartest <br />
              <span className="bg-gradient-to-r from-emerald to-emerald-dark bg-clip-text text-transparent">AI Tax Consultant</span>
            </h1>
            <p className="text-xl text-text-secondary max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
              Get instant, accurate, and expert-level answers to your complex tax queries. Zero paperwork, 100% intelligence.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/chat" className="w-full sm:w-auto px-8 py-4 bg-emerald text-white rounded-2xl font-bold text-lg hover:scale-105 transition-all shadow-xl shadow-emerald/20 flex items-center justify-center gap-2">
                Start Chatting Now <ArrowRight className="w-5 h-5" />
              </Link>
              <div className="text-sm text-text-muted font-medium flex items-center gap-2 px-6 py-4 border border-border rounded-2xl bg-white shadow-sm italic">
                <Check className="w-4 h-4 text-emerald" /> 100 FREE Credits on Signup
              </div>
            </div>
          </div>
          
          <div className="mt-20 relative animate-fade-in-scale">
            <div className="absolute -inset-4 bg-emerald/5 blur-3xl rounded-[3rem] -z-10"></div>
            <div className="glass border border-white/40 p-2 rounded-3xl shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1554224155-6726b3ff858f?q=80&w=2000&auto=format&fit=crop" 
                alt="TaxBodh AI Dashboard" 
                className="rounded-2xl border border-border shadow-inner w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ───────────────────────────────────────── */}
      <section id="features" className="py-24 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-4">Why Choose TaxBodh.ai?</h2>
            <p className="text-text-secondary font-medium">Built for Taxpayers, Professionals, and Businesses.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 bg-white border border-border rounded-3xl hover:border-emerald transition-all shadow-sm group hover-lift">
              <div className="w-12 h-12 bg-emerald/10 rounded-2xl flex items-center justify-center mb-6 text-emerald group-hover:bg-emerald group-hover:text-white transition-all">
                <Globe className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-text-primary">Official Knowledge</h3>
              <p className="text-text-secondary leading-relaxed">Direct access to Income Tax Act 2025 and real-time GST updates. No outdated info.</p>
            </div>
            
            <div className="p-8 bg-white border border-border rounded-3xl hover:border-emerald transition-all shadow-sm group hover-lift">
              <div className="w-12 h-12 bg-emerald/10 rounded-2xl flex items-center justify-center mb-6 text-emerald group-hover:bg-emerald group-hover:text-white transition-all">
                <Calculator className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-text-primary">Think Deep Mode</h3>
              <p className="text-text-secondary leading-relaxed">AI analyzes case laws and sections deeply to provide structured legal arguments.</p>
            </div>
            
            <div className="p-8 bg-white border border-border rounded-2xl hover:border-emerald transition-all shadow-sm group hover-lift">
              <div className="w-12 h-12 bg-emerald/10 rounded-2xl flex items-center justify-center mb-6 text-emerald group-hover:bg-emerald group-hover:text-white transition-all">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-text-primary">Source Attribution</h3>
              <p className="text-text-secondary leading-relaxed">Every answer comes with source keywords and act references. Verify with confidence.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Pricing Calculator Section ────────────────────── */}
      <section id="pricing" className="py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="bg-text-primary rounded-[3rem] p-8 md:p-16 text-white shadow-2xl flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1">
              <h2 className="text-4xl md:text-5xl font-bold mb-6">Simple, Transparent Pricing</h2>
              <p className="text-white/60 text-lg mb-8 max-w-lg">
                Buy credits as you need them. No subscriptions. No hidden fees. 40% more value than traditional consultants.
              </p>
              
              <ul className="space-y-4">
                <li className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-emerald rounded-full flex items-center justify-center">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>1 Credit = 1 Standard Query</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-emerald rounded-full flex items-center justify-center">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>3 Credits = Deep Thinking Mode</span>
                </li>
                <li className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-emerald rounded-full flex items-center justify-center">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>5 Credits = Visual Generation</span>
                </li>
              </ul>
            </div>
            
            <div className="w-full md:w-96 glass-dark border border-white/10 p-8 rounded-[2rem] bg-white/5 backdrop-blur-xl">
              <div className="text-center mb-8">
                <span className="text-emerald font-bold mb-2 uppercase tracking-widest text-xs block">Pricing Calculator</span>
                <div className="text-4xl font-bold mb-1">₹{calculatePrice(creditAmount)}</div>
                <div className="text-white/40 text-sm">One-time payment</div>
              </div>
              
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm font-medium">Credits to purchase</span>
                    <span className="text-emerald font-bold">{creditAmount}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setCreditAmount(Math.max(100, creditAmount - 100))}
                      className="w-10 h-10 border border-white/20 rounded-full flex items-center justify-center hover:bg-white hover:text-black transition-all"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input 
                      type="range" 
                      min="100" 
                      max="10000" 
                      step="100" 
                      value={creditAmount}
                      onChange={(e) => setCreditAmount(parseInt(e.target.value))}
                      className="flex-1 accent-emerald h-1.5 rounded-lg appearance-none bg-white/20"
                    />
                    <button 
                      onClick={() => setCreditAmount(creditAmount + 100)}
                      className="w-10 h-10 border border-white/20 rounded-full flex items-center justify-center hover:bg-white hover:text-black transition-all"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <Link href="/chat" className="block w-full py-4 bg-emerald text-white rounded-xl font-bold text-center hover:bg-emerald-dark transition-all shadow-lg shadow-emerald/40 mt-4">
                  Buy Now via WhatsApp
                </Link>
                <div className="text-center text-[10px] text-white/30 uppercase tracking-tighter">
                  Secure WhatsApp payment and instant activation
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="py-16 border-t border-border-light bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-emerald rounded-lg flex items-center justify-center text-white">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span className="text-xl font-bold font-heading tracking-tight">TaxBodh.ai</span>
              </div>
              <p className="text-text-secondary text-sm max-w-sm leading-relaxed mb-6 font-medium">
                TaxBodh.ai is on a mission to simplify Indian taxation for 1.4 billion people using cutting edge Generative AI.
              </p>
              <div className="flex gap-4">
                 <Link href="/terms" className="text-xs text-text-muted hover:text-emerald transition-colors">Terms of Service</Link>
                 <Link href="/privacy" className="text-xs text-text-muted hover:text-emerald transition-colors">Privacy Policy</Link>
              </div>
            </div>
            
            <div>
              <h4 className="font-bold mb-4 text-text-primary">Product</h4>
              <ul className="space-y-2 text-sm text-text-secondary font-medium">
                <li><Link href="/chat" className="hover:text-emerald transition-colors">AI Chat</Link></li>
                <li><Link href="#pricing" className="hover:text-emerald transition-colors">Pricing</Link></li>
                <li><Link href="/chat" className="hover:text-emerald transition-colors">Visual Mode</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4 text-text-primary">Support</h4>
              <ul className="space-y-2 text-sm text-text-secondary font-medium">
                <li><Link href="/contact" className="hover:text-emerald transition-colors">Help Center</Link></li>
                <li><Link href="/contact" className="hover:text-emerald transition-colors">Contact Us</Link></li>
                <li><Link href="/about" className="hover:text-emerald transition-colors">About Us</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border-light pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-text-muted italic">
              © 2026 TaxBodh.ai — Hosted with ❤️ on <span className="text-emerald font-semibold">TaxBodh.com</span>
            </p>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-xs text-text-muted">
                <Users className="w-3.5 h-3.5 text-emerald" /> 10,000+ Users
              </div>
              <div className="flex items-center gap-2 text-xs text-text-muted">
                 <Globe className="w-3.5 h-3.5 text-emerald" /> Made for India
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
