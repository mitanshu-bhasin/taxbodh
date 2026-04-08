"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Clock, Calendar, Share2 } from "lucide-react";
import { useParams } from "next/navigation";

export default function BlogPost() {
  const params = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBlog() {
      if (!params?.id) return;
      try {
        const docRef = doc(db, "blogs", params.id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setBlog({ id: docSnap.id, ...docSnap.data() });
        }
      } catch (err) {
        console.error("Error fetching blog:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchBlog();
  }, [params?.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex justify-center items-center">
        <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center px-6 text-center antialiased">
        <h1 className="text-5xl font-black mb-4 tracking-tight">Article Not Found</h1>
        <p className="text-slate-500 mb-8 max-w-md font-medium">The tax article you are looking for does not exist or has been removed.</p>
        <Link href="/blogs" className="h-14 px-8 bg-black text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-600 transition-colors shadow-lg shadow-black/10">
          <ArrowLeft size={18} /> Back to Journal
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white selection:bg-emerald-100 selection:text-emerald-900 font-sans antialiased text-slate-900">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/blogs" className="flex items-center gap-2.5 text-sm font-bold tracking-tighter text-slate-500 hover:text-black transition-colors">
            <ArrowLeft size={16} /> All Articles
          </Link>
          <button className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-emerald-100 hover:text-emerald-700 transition-colors cursor-pointer" title="Share Article" onClick={() => navigator.clipboard.writeText(window.location.href).then(() => alert("URL copied!"))}>
             <Share2 size={16} />
          </button>
        </div>
      </nav>

      <main className="pt-32 pb-32 max-w-3xl mx-auto px-6">
        <article className="animate-fade-in-up">
          {blog.tag && (
            <div className="text-[10px] uppercase font-black tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full inline-block mb-6 border border-emerald-100 shadow-sm">
              {blog.tag}
            </div>
          )}
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-black tracking-tight leading-[1.05] mb-8">
            {blog.title}
          </h1>

          <div className="flex flex-wrap items-center gap-6 mb-12 py-6 border-y border-slate-100">
            <div className="flex items-center gap-3">
               <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-emerald-500/20">
                 {blog.author?.[0] || 'T'}
               </div>
               <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-0.5">Author</p>
                  <p className="text-sm font-bold">{blog.author || "TaxBodh Editorial"}</p>
               </div>
            </div>
            
            <div className="h-10 w-px bg-slate-200 hidden sm:block"></div>
            
            <div className="hidden sm:block">
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5 mb-0.5"><Calendar size={12}/> Published</p>
               <p className="text-sm font-bold text-slate-700">{blog.createdAt?.toDate ? blog.createdAt.toDate().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'Recently'}</p>
            </div>
            
            <div className="h-10 w-px bg-slate-200 hidden sm:block"></div>
            
            <div>
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5 mb-0.5"><Clock size={12}/> Read Time</p>
               <p className="text-sm font-bold text-slate-700">{blog.readTime || "5 Min Read"}</p>
            </div>
          </div>

          {blog.imageUrl && (
            <div className="mb-12 rounded-[2.5rem] overflow-hidden bg-slate-100 shadow-2xl border border-slate-100 h-[300px] sm:h-[450px] relative">
              <Image src={blog.imageUrl} alt={blog.title} fill unoptimized className="object-cover" />
            </div>
          )}

          <div 
            className="prose prose-lg sm:prose-xl max-w-none prose-emerald prose-headings:font-black prose-headings:tracking-tight prose-a:text-emerald-600 prose-img:rounded-3xl prose-p:font-medium prose-p:text-slate-600 prose-p:leading-relaxed"
            dangerouslySetInnerHTML={{ __html: blog.content || "" }} 
          />
        </article>
      </main>
      
      <footer className="py-20 bg-slate-900 border-t border-slate-800 text-center rounded-t-[3rem] mt-10">
         <div className="max-w-xl mx-auto px-6">
            <h3 className="text-4xl font-black mb-6 text-white tracking-tight">Need personalized tax advice?</h3>
            <p className="text-slate-400 mb-10 text-lg">Stop reading generic articles and get AI-powered, verified answers specific to your case.</p>
            <Link href="/chat" className="inline-flex items-center justify-center gap-2 h-16 w-full sm:w-auto px-10 bg-emerald-500 text-white rounded-2xl font-black text-lg hover:bg-white hover:text-black transition-all shadow-[0_20px_40px_-15px_rgba(16,185,129,0.5)]">
              Start Free AI Consultation
            </Link>
         </div>
      </footer>
    </div>
  );
}
