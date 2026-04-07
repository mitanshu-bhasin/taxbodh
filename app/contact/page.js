"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Mail, MessageCircle, Send, Globe, ArrowLeft, CheckCircle2 } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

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
          <h1 className="text-4xl md:text-6xl font-extrabold text-text-primary mb-6 text-center">
            How Can We <span className="text-emerald">Help?</span>
          </h1>
          <p className="text-xl text-text-secondary text-center mb-16 font-medium">
            Reach out for enterprise access, credit purchases, or reporting issues.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <div className="space-y-8 mb-12">
                <div className="flex items-start gap-6 group">
                  <div className="w-12 h-12 bg-emerald/10 text-emerald rounded-2xl flex items-center justify-center group-hover:bg-emerald group-hover:text-white transition-all shadow-sm">
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-text-primary mb-1">Email Us</h3>
                    <p className="text-text-secondary mb-2 font-medium">Our team responds within 24 hours.</p>
                    <a href="mailto:support@taxbodh.com" className="text-emerald font-bold hover:underline">support@taxbodh.com</a>
                  </div>
                </div>
                
                <div className="flex items-start gap-6 group">
                  <div className="w-12 h-12 bg-gold/10 text-gold rounded-2xl flex items-center justify-center group-hover:bg-gold group-hover:text-white transition-all shadow-sm">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-text-primary mb-1">WhatsApp Chat</h3>
                    <p className="text-text-secondary mb-2 font-medium">Fastest way to get credit assistance.</p>
                    <a href="https://wa.me/taxbodh" className="text-gold font-bold hover:underline">+91 99999 XXXXX</a>
                  </div>
                </div>
                
                <div className="flex items-start gap-6 group">
                   <div className="w-12 h-12 bg-emerald/10 text-emerald rounded-2xl flex items-center justify-center group-hover:bg-emerald group-hover:text-white transition-all shadow-sm">
                    <Globe className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-text-primary mb-1">Business Enquiries</h3>
                    <p className="text-text-secondary mb-2 font-medium">Looking for bulk AI tax seats?</p>
                    <a href="mailto:bulk@taxbodh.com" className="text-emerald font-bold hover:underline">bulk@taxbodh.com</a>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2.5rem] border border-border shadow-2xl relative">
              {submitted ? (
                 <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 animate-fade-in-scale">
                    <CheckCircle2 className="w-16 h-16 text-emerald" />
                    <h3 className="text-2xl font-bold text-text-primary">Message Sent!</h3>
                    <p className="text-text-secondary font-medium">We&apos;ll get back to you shortly.</p>
                    <button 
                      onClick={() => setSubmitted(false)}
                      className="mt-6 text-emerald font-bold hover:underline"
                    >
                      Send another message
                    </button>
                 </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-text-primary mb-2">Your Name</label>
                    <input 
                      required
                      type="text" 
                      placeholder="e.g. Rahul Sharma"
                      className="w-full px-5 py-4 bg-bg-surface border border-border rounded-xl focus:ring-2 focus:ring-emerald outline-none transition-all placeholder:text-text-muted font-medium"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-text-primary mb-2">Your Email</label>
                    <input 
                      required
                      type="email" 
                      placeholder="rahul@example.com"
                      className="w-full px-5 py-4 bg-bg-surface border border-border rounded-xl focus:ring-2 focus:ring-emerald outline-none transition-all placeholder:text-text-muted font-medium"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-bold text-text-primary mb-2">Message</label>
                    <textarea 
                      required
                      rows={4}
                      placeholder="How can we help you?"
                      className="w-full px-5 py-4 bg-bg-surface border border-border rounded-xl focus:ring-2 focus:ring-emerald outline-none transition-all placeholder:text-text-muted font-medium resize-none"
                    />
                  </div>
                  
                  <button 
                    type="submit"
                    className="w-full py-4 bg-text-primary text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald transition-all shadow-xl shadow-emerald/10"
                  >
                    Send Message <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="py-12 border-t border-border-light text-center text-xs text-text-muted mt-20">
         © 2026 TaxBodh.ai — Hosted on TaxBodh.com
      </footer>
    </div>
  );
}
