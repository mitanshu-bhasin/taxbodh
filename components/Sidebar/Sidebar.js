"use client";

import { X, Trash2, ShieldCheck, Info, Trophy, Zap } from "lucide-react";
import { signOutUser } from "@/lib/auth";

function ThemeToggle({ dark, toggle }) {
  return (
    <button
      onClick={toggle}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="w-9 h-9 rounded-xl flex items-center justify-center text-lg transition-all duration-300 cursor-pointer shrink-0"
      style={{
        background: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)",
        color: dark ? "#FBBF24" : "#475569",
        border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"}`,
      }}
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
}

export default function Sidebar({
  credits,
  onNewChat,
  sidebarOpen,
  setSidebarOpen,
  dark,
  toggle,
  user,
  userData, // Added this prop for stability
  onOpenAuth,
  onOpenSettings,
  chatHistory,
  onLoadChat,
  onDeleteChat,
  currentChatId,
  onOpenPricing,
  onOpenBuy,
  onOpenClientFiles,
  onOpenLeaderboard, // Added since it was being invoked inside Sidebar
}) {
  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          style={{
            background: dark ? "rgba(0,0,0,0.8)" : "rgba(0,0,0,0.3)",
            backdropFilter: "blur(8px)",
          }}
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed top-0 left-0 h-full w-[280px] flex flex-col z-50 transition-all duration-500 cubic-bezier(0.16, 1, 0.3, 1) lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{
          background: dark ? "#000000" : "#FFFFFF",
          borderRight: `1px solid ${dark ? "#1a1a1a" : "#E2E8F0"}`,
        }}
      >
        <div className="flex items-center justify-between px-6 pt-8 pb-6 lg:pb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-black dark:bg-white flex items-center justify-center overflow-hidden shadow-lg border border-white/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
            </div>
            <h1
              className="text-xl font-black tracking-tighter uppercase italic"
              style={{ color: dark ? "white" : "black" }}
            >
              TaxBodh<span className="text-emerald-500">.ai</span>
            </h1>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/10 transition-colors text-slate-400"
          >
            <X size={24} />
          </button>
        </div>

        <div className="px-4 mb-3 flex flex-col gap-2">
          <button
            onClick={() => {
              onNewChat();
              setSidebarOpen(false);
            }}
            className="w-full py-2.5 px-4 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer border hover:-translate-y-0.5 active:translate-y-0"
            style={{ background: "transparent", borderColor: "#10B981", color: "#10B981" }}
          >
            <span className="text-lg">+</span> New Chat
          </button>
          {user && (
            <button
              onClick={() => {
                onOpenClientFiles();
                setSidebarOpen(false);
              }}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer bg-emerald-500/5 border border-emerald-500/10 text-emerald-600 hover:bg-emerald-500/10"
            >
              📁 Client Files
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-4 custom-scrollbar space-y-8">
          {user && (
            <div>
              <p className="text-[9px] font-black uppercase tracking-[2px] opacity-30 mb-3 ml-2">Account & Limits</p>
              <div className="flex flex-col gap-1.5">
                <button
                  onClick={() => {
                    onOpenSettings();
                    setSidebarOpen(false);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-3 transition-all hover:bg-black/5 dark:hover:bg-white/5 shadow-sm"
                  style={{
                    color: dark ? "rgba(255,255,255,0.7)" : "#475569",
                    background: dark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)",
                  }}
                >
                  <ShieldCheck size={14} className="text-emerald-500" /> Profile & Security
                </button>
                <button
                  onClick={() => {
                    onOpenPricing();
                    setSidebarOpen(false);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-3 transition-all hover:bg-black/5 dark:hover:bg-white/5 shadow-sm"
                  style={{
                    color: dark ? "rgba(255,255,255,0.7)" : "#475569",
                    background: dark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)",
                  }}
                >
                  <Info size={14} className="text-amber-500" /> Pricing & Limits
                </button>
                <button
                  onClick={() => {
                    onOpenLeaderboard();
                    setSidebarOpen(false);
                  }}
                  className="w-full py-2.5 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-3 transition-all hover:bg-black/5 dark:hover:bg-white/5 shadow-sm"
                  style={{
                    color: dark ? "rgba(255,255,255,0.7)" : "#475569",
                    background: dark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)",
                  }}
                >
                  <Trophy size={14} className="text-yellow-500" /> Leaderboard
                </button>

                <div
                  className="mt-4 p-4 rounded-2xl border shadow-sm relative overflow-hidden group"
                  style={{ background: dark ? "#0a0a0a" : "#FFFFFF", borderColor: dark ? "#222" : "#E2E8F0" }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[9px] font-black uppercase tracking-widest opacity-40">Credits Available</p>
                    <Zap size={14} className="text-amber-500 animate-pulse" />
                  </div>
                  <div className="flex items-end justify-between">
                    <p
                      className="text-2xl font-black tabular-nums tracking-tighter"
                      style={{ color: dark ? "white" : "black" }}
                    >
                      {credits ?? userData?.credits ?? "—"}
                    </p>
                    <button
                      onClick={() => onOpenBuy()}
                      className="text-[9px] bg-emerald-500 text-white font-black px-3 py-1.5 rounded-lg active:scale-95 transition-transform tracking-widest hover:bg-emerald-600 shadow-lg shadow-emerald-500/20"
                    >
                      RECHARGE
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div>
            <p className="text-[9px] font-black uppercase tracking-[2px] opacity-30 mb-3 ml-2">History</p>
            {chatHistory && chatHistory.length > 0 ? (
              <div className="flex flex-col gap-1">
                {chatHistory.map((chat) => (
                  <div key={chat.id} className="group flex items-center gap-1">
                    <button
                      onClick={() => onLoadChat(chat.id, chat.messages)}
                      className="flex-1 text-left px-3 py-2.5 rounded-xl text-xs font-medium truncate transition-all flex items-center gap-2"
                      style={{
                        background:
                          currentChatId === chat.id ? (dark ? "#1a1a1a" : "#F1F5F9") : "transparent",
                        color:
                          currentChatId === chat.id
                            ? (dark ? "white" : "black")
                            : (dark ? "rgba(255,255,255,0.4)" : "#64748B"),
                      }}
                    >
                      <div
                        className={`w-1.5 h-1.5 rounded-full transition-all ${
                          currentChatId === chat.id ? "bg-emerald-500 scale-100" : "bg-transparent scale-0"
                        }`}
                      />
                      <span className="truncate">{chat.title || "New Conversation"}</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteChat(chat.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-red-500 transition-all cursor-pointer"
                      title="Delete History"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-[10px] font-bold uppercase tracking-widest opacity-20">
                No history
              </div>
            )}
          </div>
        </nav>

        <div
          className="p-4 space-y-4 shrink-0 transition-colors duration-500"
          style={{
            background: dark ? "#000000" : "#fafafa",
            borderTop: `1px solid ${dark ? "#1a1a1a" : "#E2E8F0"}`,
          }}
        >
          {user ? (
            <div className="flex items-center gap-3 pt-2">
              <div className="w-10 h-10 rounded-xl overflow-hidden border-2 border-emerald-500/20 shadow-lg">
                {user.photoURL ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img 
                    src={user.photoURL} 
                    alt="User Avatar" 
                    className="w-full h-full object-cover" 
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextElementSibling.style.display = 'flex';
                    }} 
                  />
                ) : null}
                <div 
                  className="w-full h-full flex items-center justify-center text-sm font-black bg-emerald-500 text-white"
                  style={{ display: user.photoURL ? 'none' : 'flex' }}
                >
                  {(user.displayName || user.email || "?")[0].toUpperCase()}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className="text-[11px] font-black truncate tracking-tight uppercase"
                  style={{ color: dark ? "white" : "black" }}
                >
                  {user.displayName || user.email?.split("@")[0]}
                </p>
                <button
                  onClick={signOutUser}
                  className="text-[9px] font-bold uppercase tracking-widest text-red-500 hover:underline"
                >
                  Log out
                </button>
              </div>
              <ThemeToggle dark={dark} toggle={toggle} />
            </div>
          ) : (
            <div className="space-y-3">
              <button
                onClick={onOpenAuth}
                className="w-full py-3.5 px-4 rounded-xl font-black text-xs uppercase tracking-[2px] cursor-pointer text-white transition-all hover:translate-y-[-2px] active:translate-y-0"
                style={{ background: "#000", boxShadow: "0 10px 20px rgba(0,0,0,0.1)" }}
              >
                JOIN TAXBODH
              </button>
              <ThemeToggle dark={dark} toggle={toggle} />
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
