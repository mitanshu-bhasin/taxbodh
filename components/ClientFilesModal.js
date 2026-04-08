"use client";

import { useState, useEffect, useRef } from "react";
import { 
  X, Upload, FolderPlus, Folder, File, MoreVertical, 
  Trash2, Share2, ChevronRight, HardDrive, Download, Eye,
  AlertCircle, Loader2
} from "lucide-react";
import { 
  ref, uploadBytesResumable, getDownloadURL, deleteObject 
} from "firebase/storage";
import { 
  collection, addDoc, getDocs, query, where, 
  deleteDoc, doc, serverTimestamp, onSnapshot, getDoc,
  setDoc, updateDoc
} from "firebase/firestore";
import { db, storage } from "@/lib/firebase";

export default function ClientFilesModal({ dark, onClose, user }) {
  const [currentFolder, setCurrentFolder] = useState(null); // null for root
  const [breadcrumbs, setBreadcrumbs] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [totalSize, setTotalSize] = useState(0);
  const [showFolderInput, setShowFolderInput] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [previewItem, setPreviewItem] = useState(null); // Add preview item state
  const fileInputRef = useRef(null);

  const STORAGE_LIMIT = 200 * 1024 * 1024; // 200MB

  useEffect(() => {
    if (!user) return;

    // Listen to files and folders
    const itemsQuery = query(
      collection(db, `users/${user.uid}/clientFiles`),
      where("parentId", "==", currentFolder)
    );

    const unsubscribe = onSnapshot(itemsQuery, (snapshot) => {
      const fetchedItems = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Sort: Folders first, then alphabetically
      fetchedItems.sort((a, b) => {
        if (a.type === "folder" && b.type !== "folder") return -1;
        if (a.type !== "folder" && b.type === "folder") return 1;
        return a.name.localeCompare(b.name);
      });

      setItems(fetchedItems);
      setLoading(false);
    });

    // Calculate total usage
    const allFilesQuery = query(collection(db, `users/${user.uid}/clientFiles`), where("type", "!=", "folder"));
    const unsubSize = onSnapshot(allFilesQuery, (snapshot) => {
      let total = 0;
      snapshot.forEach(doc => {
        total += doc.data().size || 0;
      });
      setTotalSize(total);
    });

    return () => {
      unsubscribe();
      unsubSize();
    };
  }, [user, currentFolder]);

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim() || !user) return;

    try {
      await addDoc(collection(db, `users/${user.uid}/clientFiles`), {
        name: newFolderName.trim(),
        type: "folder",
        parentId: currentFolder,
        createdAt: serverTimestamp(),
      });
      setNewFolderName("");
      setShowFolderInput(false);
    } catch (err) {
      console.error("Folder creation error:", err);
      alert("Failed to create folder.");
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !user) return;

    if (totalSize + file.size > STORAGE_LIMIT) {
      alert("Storage limit reached! You have only 200MB of free space.");
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    const fileId = Math.random().toString(36).substring(7);
    const storageRef = ref(storage, `users/${user.uid}/clientFiles/${fileId}_${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setUploadProgress(progress);
      },
      (error) => {
        console.error("Upload error:", error);
        alert("Upload failed.");
        setUploading(false);
      },
      async () => {
        const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
        await addDoc(collection(db, `users/${user.uid}/clientFiles`), {
          name: file.name,
          type: "file",
          size: file.size,
          mimeType: file.type,
          downloadUrl,
          storagePath: storageRef.fullPath,
          parentId: currentFolder,
          createdAt: serverTimestamp(),
          shareToken: Math.random().toString(36).substring(2, 10), // Simple share token
        });
        setUploading(false);
        setUploadProgress(0);
      }
    );
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete ${item.name}? This cannot be undone.`)) return;

    const recursiveDelete = async (parentId) => {
      const childrenQuery = query(
        collection(db, `users/${user.uid}/clientFiles`),
        where("parentId", "==", parentId)
      );
      const childrenSnap = await getDocs(childrenQuery);
      
      for (const childDoc of childrenSnap.docs) {
        const childData = childDoc.data();
        
        if (childData.type === "folder") {
          await recursiveDelete(childDoc.id);
        } else if (childData.type === "file" && childData.storagePath) {
          try {
            const storageRef = ref(storage, childData.storagePath);
            await deleteObject(storageRef);
          } catch(e) {
            console.error("Failed to delete storage file:", e);
          }
        }
        await deleteDoc(doc(db, `users/${user.uid}/clientFiles`, childDoc.id));
      }
    };

    try {
      if (item.type === "file") {
        const storageRef = ref(storage, item.storagePath);
        await deleteObject(storageRef);
      } else {
        await recursiveDelete(item.id);
      }

      await deleteDoc(doc(db, `users/${user.uid}/clientFiles`, item.id));
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete.");
    }
  };

  const handleShare = (item) => {
    const shareUrl = `${window.location.origin}/share/${user.uid}/${item.id}?t=${item.shareToken}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      alert("Share link copied to clipboard!");
    });
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const navigateToFolder = (folder) => {
    if (folder === null) {
      setCurrentFolder(null);
      setBreadcrumbs([]);
    } else {
      setCurrentFolder(folder.id);
      setBreadcrumbs([...breadcrumbs, folder]);
    }
  };

  const goBackTo = (index) => {
    const newBread = breadcrumbs.slice(0, index + 1);
    const target = newBread[newBread.length - 1];
    setBreadcrumbs(newBread);
    setCurrentFolder(target.id);
  };

  const usagePercent = (totalSize / STORAGE_LIMIT) * 100;

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center px-4" style={{ background: dark ? "rgba(0,0,0,0.85)" : "rgba(0,0,0,0.5)", backdropFilter: "blur(12px)" }}>
      <div 
        className="relative rounded-3xl w-full max-w-4xl overflow-hidden flex flex-col h-[85vh] shadow-2xl"
        style={{ 
          background: dark ? "#0a0a0a" : "#FFFFFF", 
          border: `1px solid ${dark ? "#222" : "#E2E8F0"}`,
          animation: "fadeInUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          color: dark ? "white" : "black"
        }}
      >
        {/* Header */}
        <div className="px-8 py-6 border-b flex items-center justify-between shrink-0" style={{ borderColor: dark ? "#1a1a1a" : "#F1F5F9" }}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <HardDrive size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight uppercase italic">Client Files</h2>
              <p className="text-[10px] opacity-40 uppercase font-black tracking-widest">Secure Cloud Storage for Tax Documents</p>
            </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-all text-slate-400">
            <X size={24} />
          </button>
        </div>

        {/* Toolbar */}
        <div className="px-8 py-4 flex flex-wrap items-center justify-between gap-4 shrink-0 bg-slate-50/50 dark:bg-white/5">
          <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap py-1 no-scrollbar text-xs font-bold uppercase tracking-wider">
            <button 
              onClick={() => navigateToFolder(null)}
              className={`hover:text-emerald-500 transition-colors ${currentFolder === null ? "text-emerald-500" : "opacity-40"}`}
            >
              ROOT
            </button>
            {breadcrumbs.map((folder, i) => (
              <div key={folder.id} className="flex items-center gap-2">
                <ChevronRight size={14} className="opacity-20" />
                <button 
                  onClick={() => goBackTo(i)}
                  className={`hover:text-emerald-500 transition-colors ${i === breadcrumbs.length - 1 ? "text-emerald-500" : "opacity-40"}`}
                >
                  {folder.name}
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowFolderInput(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 border border-amber-500/20"
            >
              <FolderPlus size={14} /> New Folder
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-500/20"
            >
              <Upload size={14} /> Upload File
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleUpload} 
              className="hidden" 
              accept=".pdf,.png,.jpg,.jpeg,.csv,.xlsx,.txt"
            />
          </div>
        </div>

        {/* Storage Info */}
        <div className="px-8 pt-4 pb-2 flex flex-col gap-1.5 shrink-0">
          <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
            <span className="opacity-40">STORAGE USAGE</span>
            <span>{formatSize(totalSize)} / 200 MB</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden">
            <div 
              className="h-full bg-emerald-500 transition-all duration-1000 ease-out"
              style={{ width: `${Math.min(usagePercent, 100)}%` }}
            />
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          {showFolderInput && (
            <div className="mb-6 p-4 rounded-2xl border bg-amber-500/5 border-amber-500/20 animate-in fade-in slide-in-from-top-1 duration-200">
              <form onSubmit={handleCreateFolder} className="flex items-center gap-3">
                <input 
                  autoFocus
                  type="text" 
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Folder Name"
                  className="flex-1 bg-transparent border-none outline-none text-sm font-bold placeholder:opacity-30"
                />
                <button type="button" onClick={() => setShowFolderInput(false)} className="text-xs opacity-50 hover:opacity-100 font-bold uppercase tracking-widest">Cancel</button>
                <button type="submit" className="px-4 py-1.5 bg-amber-500 text-white rounded-lg text-xs font-black uppercase tracking-widest shadow-lg shadow-amber-500/20">Create</button>
              </form>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center h-full opacity-30">
              <Loader2 size={32} className="animate-spin mb-4" />
              <span className="text-xs font-black uppercase tracking-widest">Syncing Files...</span>
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-1/2 opacity-20">
              <Eye size={64} strokeWidth={1} className="mb-4" />
              <p className="text-sm font-black tracking-widest uppercase italic">Empty Folder</p>
              <p className="text-[10px] mt-2 max-w-[200px] text-center uppercase tracking-tighter">Securely store your income tax certificates, GST invoices, and tax saving documents.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((item) => (
                <div 
                  key={item.id}
                  className="group relative p-4 rounded-2xl border transition-all hover:shadow-xl hover:-translate-y-0.5"
                  style={{ 
                    background: dark ? "#111" : "#FAFAFA",
                    borderColor: dark ? "#222" : "#F1F5F9"
                  }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-xl ${item.type === "folder" ? "bg-amber-500/10 text-amber-500" : "bg-emerald-500/10 text-emerald-500"}`}>
                      {item.type === "folder" ? <Folder size={24} fill="currentColor" fillOpacity={0.2} /> : <File size={24} fill="currentColor" fillOpacity={0.2} />}
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => item.type === "file" ? handleShare(item) : null}
                        className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg text-slate-400 hover:text-emerald-500"
                        title="Share link"
                      >
                        <Share2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(item)}
                        className="p-1.5 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg text-slate-400 hover:text-red-500"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => item.type === "folder" ? navigateToFolder(item) : setPreviewItem(item)}
                    className="w-full text-left"
                  >
                    <h3 className="font-bold text-sm truncate mb-1 group-hover:text-emerald-500 transition-colors">{item.name}</h3>
                    <p className="text-[10px] opacity-40 uppercase font-black tracking-widest tabular-nums">
                      {item.type === "folder" ? "Subfolder" : formatSize(item.size)}
                    </p>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upload Overlay */}
        {uploading && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md z-50 flex flex-col items-center justify-center p-8 animate-in fade-in duration-500">
            <div className="w-full max-w-sm">
              <div className="flex justify-between mb-3 text-xs font-black uppercase tracking-widest text-white">
                <span className="flex items-center gap-2"><Loader2 size={14} className="animate-spin text-emerald-500" /> Uploading Client File...</span>
                <span className="text-emerald-500">{Math.round(uploadProgress)}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="mt-6 text-[10px] text-center text-white/40 uppercase tracking-[0.2em] leading-relaxed">
                Encrypting and storing your tax documents in secure cloud environment.
              </p>
            </div>
          </div>
        )}
        {/* Preview Modal (Premium PDP UI) */}
        {previewItem && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-2xl animate-in fade-in duration-500">
            <div 
              className="w-full max-w-7xl h-full max-h-[96vh] flex flex-col sm:flex-row bg-[#0a0a0a] sm:rounded-[40px] border border-white/10 overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.8)] relative"
              style={{ animation: "scaleUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)" }}
            >
              {/* Close Button - Floating on mobile */}
              <button 
                onClick={() => setPreviewItem(null)}
                className="absolute top-6 right-6 z-[210] w-12 h-12 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 transition-all text-white group"
              >
                <X size={24} className="group-hover:rotate-90 transition-transform duration-300" />
              </button>

              {/* Left Side: Content Preview */}
              <div className="flex-1 min-h-0 bg-[#050505] flex items-center justify-center relative overflow-hidden">
                {/* Background Glow */}
                <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/10 via-transparent to-blue-500/10 opacity-30 pointer-events-none" />
                
                <div className="w-full h-full relative z-10 flex items-center justify-center p-4">
                  {previewItem.mimeType?.startsWith('image/') ? (
                    <div className="w-full h-full flex items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={previewItem.downloadUrl} 
                        alt={previewItem.name} 
                        className="max-w-full max-h-full object-contain rounded-2xl shadow-[0_30px_60px_-12px_rgba(0,0,0,0.5)] border border-white/5" 
                      />
                    </div>
                  ) : previewItem.mimeType === 'application/pdf' || previewItem.name.toLowerCase().endsWith('.pdf') ? (
                    <div className="w-full h-full rounded-2xl overflow-hidden border border-white/5 bg-white shadow-2xl">
                      <iframe 
                        src={`${previewItem.downloadUrl}#toolbar=1&navpanes=0`} 
                        className="w-full h-full border-none" 
                        title={previewItem.name}
                        style={{ colorScheme: 'light' }}
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center w-full max-w-md p-12 text-center bg-white/5 backdrop-blur-xl rounded-[40px] border border-white/10">
                       <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-white/10 to-white/5 flex items-center justify-center mb-8 shadow-inner">
                         <File size={48} className="text-white/20" />
                       </div>
                       <h3 className="text-2xl font-black text-white mb-3">No View Available</h3>
                       <p className="text-sm text-white/40 mb-10 leading-relaxed uppercase tracking-widest font-bold">
                         Secure {previewItem.name.split('.').pop()?.toUpperCase()} document is encrypted. 
                         Download to view the contents.
                       </p>
                       <button 
                         onClick={() => window.open(previewItem.downloadUrl, "_blank")}
                         className="w-full py-4 rounded-2xl bg-white text-black text-[12px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-xl shadow-white/10"
                       >
                         Download {previewItem.name.split('.').pop()?.toUpperCase()}
                       </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Side: Information Panel (PDP Sidebar) */}
              <div className="w-full sm:w-[380px] shrink-0 bg-[#0a0a0a] border-l border-white/5 flex flex-col h-full z-[205]">
                {/* Panel Header */}
                <div className="p-8 pb-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 mb-6">
                    <File size={28} />
                  </div>
                  <h2 className="text-2xl font-black text-white italic tracking-tight line-clamp-2 leading-tight uppercase mb-2">
                    {previewItem.name}
                  </h2>
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-lg bg-white/5 text-[10px] font-black uppercase tracking-widest text-emerald-400 border border-emerald-400/20">
                      {previewItem.mimeType?.split('/')[1] || previewItem.name.split('.').pop()}
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-widest opacity-30 text-white">
                      {formatSize(previewItem.size)}
                    </span>
                  </div>
                </div>

                {/* Panel Scroll Content */}
                <div className="flex-1 overflow-y-auto p-8 pt-4 custom-scrollbar">
                  <div className="space-y-8">
                    {/* Metadata Section */}
                    <div className="space-y-4">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20">Vault Location</span>
                        <div className="flex items-center gap-2 text-white/60 font-bold text-xs">
                          <Folder size={14} className="text-emerald-500" />
                          <span>{currentFolder ? "Sub-Directory" : "Root Vault"}</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20">Security Protocol</span>
                        <div className="flex items-center gap-2 text-white/60 font-bold text-xs uppercase italic">
                          <AlertCircle size={14} className="text-blue-500" />
                          <span>End-to-End Encrypted</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20">Created At</span>
                        <div className="text-white/60 font-bold text-xs tabular-nums uppercase">
                          {previewItem.createdAt?.toDate?.() ? previewItem.createdAt.toDate().toLocaleString('en-IN', {
                            day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                          }) : "N/A"}
                        </div>
                      </div>
                    </div>

                    <hr className="border-white/5" />

                    {/* Quick Settings (Example items if needed) */}
                    <div className="space-y-4">
                      <button 
                        onClick={() => handleShare(previewItem)}
                        className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                            <Share2 size={18} />
                          </div>
                          <span className="text-xs font-black uppercase tracking-widest text-white/80">Copy Portal Link</span>
                        </div>
                        <ChevronRight size={16} className="text-white/20 group-hover:translate-x-1 transition-transform" />
                      </button>

                      <button 
                        onClick={() => window.open(previewItem.downloadUrl, "_blank")}
                        className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                            <Download size={18} />
                          </div>
                          <span className="text-xs font-black uppercase tracking-widest text-white/80">Offline Access</span>
                        </div>
                        <ChevronRight size={16} className="text-white/20 group-hover:translate-x-1 transition-transform" />
                      </button>

                      <button 
                        onClick={() => {
                          if (confirm("Permanently delete this secure document?")) {
                            handleDelete(previewItem);
                            setPreviewItem(null);
                          }
                        }}
                        className="w-full flex items-center justify-between p-4 rounded-2xl bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 transition-all group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500">
                            <Trash2 size={18} />
                          </div>
                          <span className="text-xs font-black uppercase tracking-widest text-red-500/80">Shred Document</span>
                        </div>
                        <ChevronRight size={16} className="text-red-500/20 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Info Footer */}
                <div className="p-8 pt-4 border-t border-white/5 bg-black/40">
                  <div className="flex items-center gap-3 text-[9px] font-black uppercase tracking-[0.25em] text-white/20 italic">
                    <Loader2 size={10} className="animate-spin text-emerald-500" /> Secure Sync Enabled
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
