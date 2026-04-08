"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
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
  Minus,
  Sparkles,
  Search,
  Layout,
  FileText,
  ShieldAlert,
  HelpCircle,
  ExternalLink,
  Star
} from "lucide-react";

// ── Particle Background Component ─────────────────────────────
const ParticleBackground = () => {
  const [particles, setParticles] = React.useState([]);
  const [glows, setGlows] = React.useState([]);
  const [sparkles, setSparkles] = React.useState([]);
  const [shootingStars, setShootingStars] = React.useState([]);
  
  React.useEffect(() => {
    // Small fast moving particles
    setParticles([...Array(50)].map((_, i) => ({
      id: i,
      size: Math.random() * 3 + 1,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      animDuration: `${Math.random() * 20 + 10}s`,
      animDelay: `${Math.random() * 10}s`,
      opacity: Math.random() * 0.4 + 0.1
    })));
    
    // Large slow drifting glowing orbs
    setGlows([...Array(8)].map((_, i) => ({
      id: i,
      size: Math.random() * 500 + 400,
      left: `${Math.random() * 120 - 10}%`,
      top: `${Math.random() * 120 - 10}%`,
      animDuration: `${Math.random() * 50 + 30}s`,
      animDelay: `${Math.random() * 10}s`,
      color: i % 4 === 0 ? 'emerald' : (i % 4 === 1 ? 'amber' : (i % 4 === 2 ? 'teal' : 'sky'))
    })));

    // Fast tiny sparkles (chamk / stars) - increased density
    setSparkles([...Array(80)].map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: Math.random() * 3 + 1,
      duration: `${Math.random() * 4 + 1}s`,
      delay: `${Math.random() * 10}s`
    })));

    // Rare shooting stars for that "wow" factor
    setShootingStars([...Array(4)].map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 50}%`,
      delay: `${Math.random() * 20}s`,
      duration: `${Math.random() * 2 + 1}s`
    })));
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      <div className="absolute top-0 left-0 w-full h-full bg-linear-to-b from-white via-emerald-50/10 to-white opacity-80 backdrop-blur-[2px]"></div>
      
      <style>{`
        @keyframes float-particle {
          0% { transform: translateY(0) translateX(0) scale(1); opacity: 0; }
          10% { opacity: 0.5; }
          90% { opacity: 0.5; }
          100% { transform: translateY(-400px) translateX(200px) scale(0.2); opacity: 0; }
        }
        @keyframes drift {
          0% { transform: translate(0, 0) scale(1) rotate(0deg); }
          50% { transform: translate(150px, -80px) scale(1.2) rotate(5deg); }
          100% { transform: translate(-80px, 80px) scale(0.8) rotate(-5deg); }
        }
        @keyframes sparkle-pulse {
          0%, 100% { transform: scale(0); opacity: 0; filter: blur(0px); }
          50% { transform: scale(1.8); opacity: 1; filter: blur(1px); box-shadow: 0 0 20px currentColor, 0 0 40px currentColor; }
        }
        @keyframes shooting-star {
          0% { transform: translateX(0) translateY(0) rotate(-45deg) scale(0); opacity: 0; }
          10% { opacity: 1; scale(1); }
          20% { transform: translateX(300px) translateY(300px) rotate(-45deg) scale(1); opacity: 0; }
          100% { transform: translateX(300px) translateY(300px) rotate(-45deg) scale(0); opacity: 0; }
        }
        @keyframes bg-glow {
          0% { background-position: 0% 0%; }
          50% { background-position: 100% 100%; }
          100% { background-position: 0% 0%; }
        }
      `}</style>

      {/* Static large glow patches with slow pulse */}
      <div className="absolute -top-60 -left-60 w-[1200px] h-[1000px] bg-emerald-500/10 blur-[200px] rounded-full mix-blend-multiply animate-pulse" style={{ animationDuration: '12s' }}></div>
      <div className="absolute top-1/3 -right-60 w-[1100px] h-[1100px] bg-amber-400/10 blur-[180px] rounded-full mix-blend-multiply animate-pulse" style={{ animationDuration: '18s' }}></div>
      <div className="absolute bottom-0 left-1/3 w-[1000px] h-[800px] bg-teal-400/5 blur-[150px] rounded-full mix-blend-multiply animate-pulse" style={{ animationDuration: '20s' }}></div>
      
      {/* Drifting large glowing orbs */}
      {glows.map(g => (
        <div key={`glow-${g.id}`} 
          className={`absolute rounded-full blur-[120px] opacity-25 mix-blend-multiply transition-all
            ${g.color === 'emerald' ? 'bg-emerald-400' : (g.color === 'amber' ? 'bg-amber-300' : (g.color === 'teal' ? 'bg-teal-300' : 'bg-sky-200'))}`}
          style={{
            width: `${g.size}px`,
            height: `${g.size}px`,
            left: g.left,
            top: g.top,
            animation: `drift ${g.animDuration} ease-in-out infinite alternate ${g.animDelay}`
          }}
        ></div>
      ))}

      {/* Shooting Stars */}
      {shootingStars.map(ss => (
        <div key={`ss-${ss.id}`}
          className="absolute h-[2px] w-[150px] bg-linear-to-r from-transparent via-emerald-400 to-white opacity-0"
          style={{
            left: ss.left,
            top: ss.top,
            animation: `shooting-star ${ss.duration} linear infinite ${ss.delay}`
          }}
        ></div>
      ))}

      {/* Tiny Sparkling Chamk (Stars) */}
      {sparkles.map(s => (
         <div key={`sparkle-${s.id}`}
           className={`${s.id % 2 === 0 ? 'bg-emerald-300' : 'bg-amber-200'} rounded-full text-emerald-400`}
           style={{
             position: 'absolute',
             width: `${s.size}px`,
             height: `${s.size}px`,
             left: s.left,
             top: s.top,
             animation: `sparkle-pulse ${s.duration} ease-in-out infinite ${s.delay}`
           }}
         ></div>
      ))}

      {/* Rising soft particles */}
      {particles.map((p) => (
        <div key={`part-${p.id}`}
          className="absolute rounded-full bg-emerald-500/20"
          style={{
            width: `${p.size}px`,
            height: `${p.size}px`,
            left: p.left,
            top: p.top,
            animation: `float-particle ${p.animDuration} linear infinite ${p.animDelay}`,
            opacity: p.opacity
          }}
        ></div>
      ))}
    </div>
  );
};

export default function LandingPage() {
  const [creditAmount, setCreditAmount] = useState(500);
  const creditPrice = 0.85; // 0.85 INR per credit (Optimized for 40%+ margin)
  
  const calculatePrice = (amount) => {
    return (amount * creditPrice).toLocaleString("en-IN", {
      maximumFractionDigits: 0,
      style: "currency",
      currency: "INR",
    });
  };

  const WHATSAPP_NUMBER = "919050111116"; 
  const getWhatsAppLink = () => {
    const text = `Hi TaxBodh! I want to buy ${creditAmount} credits for my account. My name is [Name] and email is [Email].`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="min-h-screen bg-white selection:bg-emerald-100 selection:text-emerald-900 font-sans antialiased text-slate-900">
      {/* ── Glass Header ───────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-xl border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center text-white transition-all group-hover:bg-emerald-500">
                <ShieldCheck size={18} />
              </div>
              <span className="text-xl font-bold tracking-tighter text-black">
                TaxBodh<span className="text-emerald-500">.ai</span>
              </span>
            </Link>
            
            <div className="hidden lg:flex items-center gap-6">
              <Link href="#solutions" className="text-sm font-medium text-slate-500 hover:text-black transition-colors">Solutions</Link>
              <Link href="#pricing" className="text-sm font-medium text-slate-500 hover:text-black transition-colors">Pricing</Link>
              <Link href="/blogs" className="text-sm font-medium text-slate-500 hover:text-black transition-colors">Blogs</Link>
              <Link href="/about" className="text-sm font-medium text-slate-500 hover:text-black transition-colors">About</Link>
              <Link href="/contact" className="text-sm font-medium text-slate-500 hover:text-black transition-colors">Contact</Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/chat" className="text-sm font-semibold text-slate-600 hover:text-black transition-colors">
              Log In
            </Link>
            <Link href="/chat" className="h-10 px-5 bg-black text-white text-[13px] font-bold rounded-full hover:bg-slate-800 transition-all flex items-center gap-2 shadow-sm">
              Get Started <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </nav>

      {/* ── High Contrast Hero ─────────────────────────────── */}
      <section className="relative pt-40 pb-32 overflow-hidden bg-white">
        <ParticleBackground />

        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="animate-fade-in-up">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-[11px] font-bold tracking-wide uppercase mb-8">
              <Sparkles size={14} className="fill-emerald-500 animate-pulse" />
              1.4 Billion Indians • 1 Accurate AI
            </div>
            
            <h1 className="text-5xl md:text-8xl font-black text-black mb-8 tracking-tight font-heading leading-[0.9]">
              Professional Tax Advice.<br />
              <span className="bg-linear-to-r from-emerald-600 to-emerald-400 bg-clip-text text-transparent">Instant & Accessible.</span>
            </h1>
            
            <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-12 leading-relaxed font-medium">
              TaxBodh.ai simplifies the <span className="text-black font-bold">Indian Income Tax Act 2025</span> and GST codes using advanced, verified generative AI. Designed for speed, accuracy, and clarity.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <Link href="/chat" className="w-full sm:w-auto h-16 px-12 bg-black text-white rounded-2xl font-bold text-lg hover:bg-emerald-600 transition-all shadow-[0_20px_40px_-15px_rgba(0,0,0,0.3)] flex items-center justify-center gap-2.5 group">
                Try TaxBodh Free <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              
              <div className="flex items-center gap-4 group cursor-default">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-600">
                  <Plus size={20} />
                </div>
                <div className="text-left">
                  <p className="text-[10px] uppercase tracking-[0.2em] font-black text-slate-400">Exclusive Offer</p>
                  <p className="text-sm font-bold text-emerald-600">100 Free Credits on Signup</p>
                </div>
              </div>
            </div>
          </div>

          {/* Screenshot Wrapper */}
          <div className="mt-24 relative animate-fade-in-up [animation-delay:200ms]">
            <div className="relative mx-auto max-w-5xl rounded-[2.5rem] bg-slate-900 p-2 shadow-2xl overflow-hidden group">
              <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent pointer-events-none"></div>
              <div className="rounded-[2rem] overflow-hidden border border-slate-800">
                <Image 
                  src="/dashboard.png" 
                  alt="TaxBodh AI Advanced Dashboard" 
                  width={1600}
                  height={900}
                  priority
                  className="w-full h-auto transform transition-transform duration-1000 group-hover:scale-[1.02]"
                />
              </div>
            </div>
            
            {/* Trust Badges */}
            <div className="mt-16 flex flex-wrap justify-center items-center gap-12 opacity-40 grayscale hover:grayscale-0 transition-all">
               <span className="text-lg font-black tracking-tighter">FINANCE MINISTRIES</span>
               <span className="text-lg font-black tracking-tighter capitalize">Income Tax India</span>
               <span className="text-lg font-black tracking-tighter uppercase">GST Network</span>
               <span className="text-lg font-black tracking-tighter">CBDT DATASET</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features Matrix ────────────────────────────────── */}
      <section id="solutions" className="py-32 bg-slate-50/50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black text-black tracking-tight mb-6">Tax Intelligence, Redefined.</h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto font-medium">Built for the modern Indian taxpayer who values time and precision.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Search,
                title: "Real-time RAG Search",
                desc: "Scans official 2025 gazettes, circulars, and case laws in seconds. No more outdated information.",
                color: "bg-emerald-500"
              },
              {
                icon: Layout,
                title: "Visual Intelligence",
                desc: "Complex deductions explained via crystal-clear infographics and cards. See your savings visually.",
                color: "bg-black"
              },
              {
                icon: Sparkles,
                title: "Deep Reasoning 2.0",
                desc: "Walk through every clause like a professional consultant. AI that thinks before it speaks.",
                color: "bg-emerald-500"
              }
            ].map((item, i) => (
              <div key={i} className="bg-white p-10 rounded-[2.5rem] border border-slate-200/60 shadow-sm hover:border-emerald-500/50 hover:shadow-xl hover:shadow-emerald-500/5 transition-all group">
                <div className={`w-14 h-14 ${item.color} rounded-2xl flex items-center justify-center text-white mb-8 group-hover:scale-110 transition-transform`}>
                  <item.icon size={28} />
                </div>
                <h3 className="text-2xl font-black text-black mb-4 tracking-tight">{item.title}</h3>
                <p className="text-slate-500 leading-relaxed font-medium">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Interactive Pricing ────────────────────────────── */}
      <section id="pricing" className="py-32 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10">
              <h2 className="text-5xl md:text-7xl font-black text-black tracking-tight leading-[0.95]">
                Pricing that <br />
                <span className="text-emerald-500 italic">Respects You.</span>
              </h2>
              <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-lg">
                No monthly recurring trap. Charge your wallet once and use the credits whenever you need them. Lifetime validity.
              </p>
              
              <div className="space-y-4">
                {[
                  "Verified Data Sources Only",
                  "Lifetime Credit Validity",
                  "Priority WhatsApp Desk",
                  "Privacy-First Interaction"
                ].map((text, i) => (
                  <div key={i} className="flex items-center gap-3 text-slate-900 font-bold">
                    <div className="w-6 h-6 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center">
                      <Check size={14} strokeWidth={3} />
                    </div>
                    {text}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-50 p-10 md:p-14 rounded-[4rem] border border-slate-200/60 shadow-inner relative group">
              <div className="absolute -top-6 -right-6 h-12 px-6 bg-black text-white text-[10px] font-black uppercase tracking-widest flex items-center rounded-2xl shadow-2xl rotate-12 group-hover:rotate-6 transition-transform">
                Starter Pack Active
              </div>

              <div className="text-center mb-12">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-4">You Pay Exactly</p>
                <div className="text-8xl font-black text-black tracking-tighter mb-2">
                  {calculatePrice(creditAmount).split(".")[0]}
                </div>
                <p className="text-sm font-bold text-emerald-600">Plus 100 Credits Bonus</p>
              </div>

              <div className="space-y-12">
                <div className="space-y-6">
                  <div className="flex justify-between items-center px-2">
                    <span className="text-sm font-black uppercase tracking-widest text-slate-400">Total Credits</span>
                    <span className="text-3xl font-black text-black">{creditAmount}</span>
                  </div>
                  <div className="flex items-center gap-6">
                    <button 
                      onClick={() => setCreditAmount(Math.max(100, creditAmount - 100))}
                      className="w-14 h-14 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-black hover:bg-slate-50 transition-all active:scale-95 shadow-sm"
                    >
                      <Minus size={24} />
                    </button>
                    <input 
                      type="range" 
                      min="100" 
                      max="10000" 
                      step="100" 
                      value={creditAmount}
                      onChange={(e) => setCreditAmount(parseInt(e.target.value))}
                      className="flex-1 accent-black h-2 rounded-full appearance-none bg-slate-200"
                    />
                    <button 
                      onClick={() => setCreditAmount(creditAmount + 100)}
                      className="w-14 h-14 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-black hover:bg-slate-50 transition-all active:scale-95 shadow-sm"
                    >
                      <Plus size={24} />
                    </button>
                  </div>
                </div>

                <a 
                  href={getWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-20 bg-emerald-500 text-white rounded-3xl font-black text-xl flex items-center justify-center hover:bg-black transition-all shadow-[0_30px_60px_-15px_rgba(16,185,129,0.4)]"
                >
                  Buy via WhatsApp
                </a>

                <div className="flex items-center justify-center gap-4 text-slate-400">
                  <Globe size={16} />
                  <p className="text-[10px] font-bold uppercase tracking-widest">Instant Activation Pan-India</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Contact Bridge ────────────────────────────────── */}
      <section className="py-20 bg-black text-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-12">
           <div className="space-y-4 text-center md:text-left">
              <h3 className="text-4xl font-black tracking-tight">Still have questions?</h3>
              <p className="text-slate-400 font-medium">Our legal team is available for enterprise consultation and API access.</p>
           </div>
           <Link href="/contact" className="h-16 px-10 bg-white text-black rounded-2xl font-black text-base hover:bg-emerald-400 transition-all flex items-center gap-3">
              Talk to an Expert <HelpCircle size={20} />
           </Link>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="pt-32 pb-16 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-20 mb-20">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center text-white">
                  <ShieldCheck size={22} />
                </div>
                <span className="text-2xl font-black tracking-tighter">TaxBodh.ai</span>
              </div>
              <p className="text-slate-500 font-medium leading-relaxed max-w-sm mb-10">
                Empowering the Indian diaspora with authoritative, instant, and ethical tax intelligence. Built on the 2025 Finance Framework. <br />
                <span className="inline-flex items-center gap-1.5 mt-4 text-xs font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-tighter shadow-sm border border-emerald-100/50">
                  <Star size={10} fill="currentColor" /> A Product of Explyra
                </span>
              </p>
              <div className="flex items-center gap-6">
                 <Link href="/terms" className="text-xs font-black text-slate-400 hover:text-black uppercase tracking-widest transition-colors">Terms of Service</Link>
                 <Link href="/privacy" className="text-xs font-black text-slate-400 hover:text-black uppercase tracking-widest transition-colors">Privacy Policy</Link>
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-black mb-8">Ecosystem</h4>
              <ul className="space-y-4">
                <li><Link href="/chat" className="text-sm font-bold text-slate-500 hover:text-emerald-600 transition-colors">AI Chat Interface</Link></li>
                <li><Link href="#pricing" className="text-sm font-bold text-slate-500 hover:text-emerald-600 transition-colors">Credit Recharge</Link></li>
                <li><Link href="/about" className="text-sm font-bold text-slate-500 hover:text-emerald-600 transition-colors">Our Methodology</Link></li>
                <li><Link href="/contact" className="text-sm font-bold text-slate-500 hover:text-emerald-600 transition-colors">Partner Program</Link></li>
              </ul>
            </div>

            <div>
               <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-black mb-8">Verified Registry</h4>
               <div className="space-y-6">
                  <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <ShieldAlert size={16} />
                     </div>
                     <p className="text-xs font-bold text-slate-500">Regulated Entity Compliance</p>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
                        <Users size={16} />
                     </div>
                     <p className="text-xs font-bold text-slate-500">10,000+ Active Taxpayers</p>
                  </div>
               </div>
            </div>
          </div>

          <div className="pt-10 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              © 2026 TAXBODH.AI • DIRECT DIGITAL ASSET OF <Link href="https://taxbodh.com" className="text-black hover:text-emerald-600 underline underline-offset-4">TAXBODH.COM</Link>
            </p>
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
               <span className="text-[10px] font-black text-black uppercase tracking-widest">All Infrastructure Operational</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
