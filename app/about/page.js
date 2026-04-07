"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowLeft, Target, Eye, Heart, HelpCircle } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-mesh selection:bg-emerald-light selection:text-emerald-dark">
      <nav className="sticky top-0 z-50 glass border-b border-border-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-emerald rounded-lg flex items-center justify-center">
                <ShieldCheck className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-bold font-heading tracking-tight text-text-primary">
                TaxBodh<span className="text-emerald">.ai</span>
              </span>
            </Link>
            <Link href="/" className="text-sm font-semibold flex items-center gap-2 text-text-secondary hover:text-emerald transition-all">
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </Link>
          </div>
        </div>
      </nav>

      <section className="py-20 animate-fade-in-up">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-6xl font-extrabold text-text-primary mb-8 text-center">
            Democratizing <span className="text-emerald">Tax Knowledge</span>
          </h1>
          
          <div className="prose prose-lg max-w-none text-text-secondary leading-relaxed space-y-8">
            <p className="font-medium text-lg italic text-text-primary text-center">
              "TaxBodh was built with one goal: To make the complex Income Tax Act of India accessible to every citizen, instantly."
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-12">
               <div className="p-8 bg-white border border-border rounded-3xl shadow-sm">
                  <div className="w-10 h-10 bg-emerald/10 text-emerald rounded-xl flex items-center justify-center mb-4">
                    <Target className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-bold text-text-primary mb-2">Our Mission</h3>
                  <p className="text-sm">To simplify 400+ sections of the Income Tax Act into conversational, human-readable answers.</p>
               </div>
               <div className="p-8 bg-white border border-border rounded-3xl shadow-sm">
                  <div className="w-10 h-10 bg-gold/10 text-gold rounded-xl flex items-center justify-center mb-4">
                    <Eye className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-bold text-text-primary mb-2">Our Vision</h3>
                  <p className="text-sm">Becoming the world&apos;s most trusted AI tax consultant for the Indian diaspora and beyond.</p>
               </div>
            </div>

            <h2 className="text-3xl font-bold text-text-primary">Built for Accuracy</h2>
            <p>
              Unlike generic AI models, TaxBodh.ai is fine-tuned on the <strong>Income Tax Act 2025</strong> and official circulars from the CBDT. 
              Our RAG (Retrieval-Augmented Generation) infrastructure ensures that every response is grounded in reality, not AI hallucinations.
            </p>

            <div className="p-8 bg-text-primary text-white rounded-[2.5rem] relative overflow-hidden shadow-2xl">
              <HelpCircle className="absolute -bottom-8 -right-8 w-40 h-40 text-white/5" />
              <h3 className="text-2xl font-bold mb-4">Why the name &apos;TaxBodh&apos;?</h3>
              <p className="text-white/70 leading-relaxed font-medium">
                The word <span className="text-emerald font-bold">&apos;Bodh&apos;</span> comes from Sanskrit, meaning &apos;Insight&apos; or &apos;Awakening&apos;. 
                TaxBodh represents the awakening of tax knowledge for the common user.
              </p>
            </div>
            
            <p className="text-center pt-12">
              <Link href="/chat" className="inline-flex px-8 py-4 bg-emerald text-white font-bold rounded-2xl hover:scale-105 transition-all shadow-xl shadow-emerald/20">
                Experience the Future of Tax <ArrowLeft className="w-5 h-5 rotate-180 ml-2" />
              </Link>
            </p>
          </div>
        </div>
      </section>

      <footer className="py-12 border-t border-border-light text-center text-xs text-text-muted mt-20">
         © 2026 TaxBodh.ai — Based in India, Built for the World.
      </footer>
    </div>
  );
}
