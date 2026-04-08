"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, BookOpen, Clock } from "lucide-react";

export default function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBlogs() {
      try {
        const q = query(collection(db, "blogs"), orderBy("createdAt", "desc"));
        const snap = await getDocs(q);
        const data = [];
        snap.forEach(doc => data.push({ id: doc.id, ...doc.data() }));
        setBlogs(data);
      } catch (err) {
        console.error("Error fetching blogs:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchBlogs();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-emerald-100 selection:text-emerald-900 font-sans antialiased text-slate-900">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-xl border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tighter text-black hover:opacity-70 transition-opacity">
            <ArrowLeft size={18} /> Back to TaxBodh
          </Link>
          <div className="text-sm font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
            Insights
          </div>
        </div>
      </nav>

      <main className="pt-32 pb-24 max-w-7xl mx-auto px-6">
        <div className="mb-16 text-center">
          <h1 className="text-5xl md:text-6xl font-black text-black tracking-tight mb-6">Tax Intelligence <span className="text-emerald-500 italic">Journal</span></h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto font-medium">Expert insights on the Indian Income Tax Act, GST, and smart financial planning strategies.</p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin"></div>
          </div>
        ) : blogs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map((blog) => (
              <Link href={`/blogs/${blog.id}`} key={blog.id} className="group flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200 hover:border-emerald-500/50 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all cursor-pointer">
                <div className="h-48 bg-slate-100 relative overflow-hidden">
                  {blog.imageUrl ? (
                    <Image src={blog.imageUrl} alt={blog.title} fill unoptimized className="object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full bg-linear-to-br from-emerald-400 to-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform duration-500">
                      <BookOpen size={48} className="text-white/30" />
                    </div>
                  )}
                  {blog.tag && (
                    <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-white text-[10px] uppercase font-black tracking-widest px-3 py-1 rounded-full">
                      {blog.tag}
                    </div>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h2 className="text-xl font-bold text-black mb-3 line-clamp-2 leading-tight group-hover:text-emerald-600 transition-colors">{blog.title}</h2>
                  <p className="text-sm text-slate-500 line-clamp-3 mb-6 flex-1">{blog.excerpt || (blog.content || "").replace(/<[^>]+>/g, '').substring(0, 150)}...</p>
                  
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
                    <div className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                       <Clock size={12} /> {blog.readTime || "5 min read"}
                    </div>
                    <div className="text-[11px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Read <ArrowLeft size={12} className="rotate-180" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 shadow-sm max-w-2xl mx-auto">
            <BookOpen size={48} className="mx-auto text-emerald-500/30 mb-6" />
            <h3 className="text-2xl font-black text-black mb-2 tracking-tight">No articles published yet</h3>
            <p className="text-slate-500 font-medium">Check back later for insightful tax analysis and guides.</p>
          </div>
        )}
      </main>
    </div>
  );
}
