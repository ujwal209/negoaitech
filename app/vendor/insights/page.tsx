"use client";

import React, { useEffect, useRef, useState } from "react";
import { 
  Sparkles, 
  Send, 
  Search, 
  Loader2, 
  MessageSquare, 
  Plus, 
  PanelLeftClose, 
  PanelLeft,
  ArrowRight,
  Package,
  FileText,
  Globe,
  Monitor,
  Command,
  HelpCircle,
  ExternalLink,
  Trash2,
  Edit3,
  X,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function AIInsightsPage() {
  const [sessionId, setSessionId] = useState<string>("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSessionsLoading, setIsSessionsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [sessions, setSessions] = useState<any[]>([]);
  const [renamingSession, setRenamingSession] = useState<any | null>(null);
  const [newTitle, setNewTitle] = useState("");

  useEffect(() => {
    const initialId = uuidv4();
    setSessionId(initialId);
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    setIsSessionsLoading(true);
    try {
      const res = await fetch("/api/chat/sessions");
      if (res.ok) {
        const data = await res.json();
        setSessions(data);
      }
    } catch (e) {
      console.error("Failed to fetch sessions", e);
    } finally {
      setIsSessionsLoading(false);
    }
  };

  const loadSession = async (id: string) => {
    if (isLoading) return;
    setIsLoading(true);
    setSessionId(id);
    try {
      const res = await fetch(`/api/chat/sessions/${id}/messages`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data || []);
      }
    } catch (e) {
      toast.error("Failed to load conversation history.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const appendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;
    
    setIsLoading(true);
    setInput("");
    
    const userMessage = { id: uuidv4(), role: "user", content };
    const currentMessages = [...messages, userMessage];
    setMessages(currentMessages);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: sessionId,
          messages: currentMessages,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || response.statusText);
      }

      const data = await response.json();
      setMessages((prev) => [...prev, { id: uuidv4(), role: "assistant", content: data.text }]);
      
      if (currentMessages.length === 1) {
        fetchSessions();
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to reach AI Core.");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteSession = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    // Removed alert/confirm as requested
    
    try {
      const res = await fetch(`/api/chat/sessions/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Session deleted.");
        fetchSessions();
        if (sessionId === id) {
          setMessages([]);
          setSessionId(uuidv4());
        }
      } else {
        toast.error("Failed to delete session.");
      }
    } catch (e) {
      toast.error("Error deleting session.");
    }
  };

  const renameSession = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!renamingSession || !newTitle.trim()) return;

    try {
      const res = await fetch(`/api/chat/sessions/${renamingSession.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle }),
      });
      if (res.ok) {
        toast.success("Session renamed.");
        fetchSessions();
        setRenamingSession(null);
      } else {
        toast.error("Failed to rename session.");
      }
    } catch (e) {
      toast.error("Error renaming session.");
    }
  };

  const handleFormSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    appendMessage(input);
  };

  return (
    <div className="flex h-[calc(100vh-0px)] bg-zinc-50 dark:bg-[#050505] text-zinc-900 dark:text-zinc-100 overflow-hidden font-sans selection:bg-[#00BC7D]/20">
      
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside 
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -20, opacity: 0 }}
            className="w-72 h-full border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0A0A0A] flex flex-col z-30 shrink-0"
          >
            <div className="p-6 flex flex-col h-full uppercase tracking-tighter">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#00BC7D] flex items-center justify-center shadow-lg shadow-[#00BC7D]/20">
                    <Sparkles size={18} className="text-white" />
                  </div>
                  <div>
                    <span className="text-sm font-bold tracking-tight block leading-none">Nego Intelligence</span>
                    <span className="text-[10px] text-[#00BC7D] font-bold mt-1 block tracking-widest uppercase">Admin Core</span>
                  </div>
                </div>
              </div>

              <Button 
                onClick={() => { setMessages([]); setSessionId(uuidv4()); }}
                className="w-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:opacity-90 rounded-xl h-11 transition-all shadow-sm mb-8 flex items-center gap-2 font-semibold text-xs border-none"
              >
                <Plus size={16} /> NEW ANALYTICS CHAT
              </Button>
              
              <div className="flex-1 overflow-y-auto space-y-4 px-1 custom-scrollbar">
                <div>
                  <h3 className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-[0.2em] mb-4 px-2">History</h3>
                  <div className="space-y-1">
                    {isSessionsLoading ? (
                      [1, 2, 3].map(i => <div key={i} className="h-10 w-full bg-zinc-100 dark:bg-zinc-800/50 rounded-lg animate-pulse" />)
                    ) : sessions.length > 0 ? (
                      sessions.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => loadSession(s.id)}
                          className={cn(
                            "group flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl transition-all text-[13px] relative",
                            sessionId === s.id 
                              ? 'bg-[#00BC7D]/10 text-[#00BC7D]' 
                              : 'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                          )}
                        >
                          <MessageSquare size={14} className={sessionId === s.id ? 'text-[#00BC7D]' : 'text-zinc-400'} />
                          <span className="truncate flex-1 font-medium pr-12">{s.title || 'Inquiry Session'}</span>
                          <div className="absolute right-2 opacity-0 group-hover:opacity-100 flex items-center gap-1">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setRenamingSession(s);
                                setNewTitle(s.title || "");
                              }}
                              className="p-1.5 hover:bg-[#00BC7D]/10 hover:text-[#00BC7D] rounded-lg transition-all"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button 
                              onClick={(e) => deleteSession(e, s.id)}
                              className="p-1.5 hover:bg-red-500/10 hover:text-red-500 rounded-lg transition-all"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </button>
                      ))
                    ) : (
                      <p className="text-[11px] text-center text-zinc-400 py-10 italic">No previous logs found.</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-auto pt-6 border-t border-zinc-100 dark:border-zinc-800/50">
                 <button className="flex items-center gap-3 w-full px-3 py-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors text-[13px] font-medium">
                    <HelpCircle size={16} />
                    <span>Documentation</span>
                 </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Primary Area */}
      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        
        {/* Navbar */}
        <header className="h-20 flex items-center justify-between px-8 border-b border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-[#050505]/50 backdrop-blur-xl z-20">
          <div className="flex items-center gap-5">
            {!isSidebarOpen && (
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setIsSidebarOpen(true)}
                className="rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 shrink-0"
              >
                <PanelLeft size={20} />
              </Button>
            )}
            <div>
               <h1 className="text-sm font-bold tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
                 Market Analyst <span className="text-[10px] bg-[#00BC7D]/10 text-[#00BC7D] px-2 py-0.5 rounded-full font-black uppercase tracking-widest">Active</span>
               </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             <Button variant="ghost" size="sm" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white text-xs font-bold gap-2 rounded-xl">
                <ExternalLink size={14} /> EXPORT
             </Button>
             <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-800 border-2 border-[#00BC7D]/50" />
          </div>
        </header>

        {/* Conversation View */}
        <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
          <div className="max-w-4xl mx-auto py-16 px-8 space-y-12 pb-56">
            {messages.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="flex flex-col items-center justify-center min-h-[60vh] text-center"
              >
                <div className="mb-10 relative">
                   <div className="w-24 h-24 rounded-[2rem] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center shadow-2xl shadow-zinc-200/50 dark:shadow-none">
                      <Sparkles size={40} className="text-[#00BC7D]" />
                   </div>
                   <div className="absolute -bottom-2 -right-2 bg-white dark:bg-zinc-900 p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-xl">
                      <Monitor size={14} className="text-[#00BC7D]" />
                   </div>
                </div>
                
                <h2 className="text-4xl font-bold tracking-tighter mb-4 text-zinc-900 dark:text-white">What shall we analyze today?</h2>
                <p className="text-zinc-500 dark:text-zinc-400 max-w-md mx-auto mb-16 text-sm font-medium leading-relaxed">
                   Access real-time inventory metrics, market trends, and historical extraction data through our agentic context engine.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl px-4">
                  {[
                    { text: "Analyze current inventory distribution", sub: "Stock levels and valuation overview", icon: <Package size={16} /> },
                    { text: "Check recent bill extractions", sub: "Review AI-processed document history", icon: <FileText size={16} /> },
                    { text: "Web search: Market price for corrugated boxes", sub: "Real-time industry rate lookup", icon: <Globe size={16} /> },
                    { text: "Predict reorder levels for low stock", sub: "Automated replenishment calculation", icon: <Search size={16} /> }
                  ].map((item, i) => (
                    <motion.button
                      whileHover={{ scale: 1.02, y: -4 }}
                      whileTap={{ scale: 0.98 }}
                      key={i}
                      onClick={() => appendMessage(item.text)}
                      className="group flex items-start gap-4 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0C0C0C] hover:border-[#00BC7D]/40 hover:bg-[#00BC7D]/5 transition-all text-left shadow-sm"
                    >
                      <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800 text-zinc-400 group-hover:text-[#00BC7D] group-hover:bg-[#00BC7D]/10 transition-colors">
                        {item.icon}
                      </div>
                      <div>
                        <span className="block text-sm font-bold text-zinc-800 dark:text-zinc-200">{item.text}</span>
                        <span className="block text-[11px] text-zinc-400 font-medium mt-1 uppercase tracking-wider">{item.sub}</span>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ) : (
              messages.map((m, idx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={m.id || idx} 
                  className={cn(
                    "flex gap-6",
                    m.role === 'user' ? "flex-row-reverse" : "flex-row"
                  )}
                >
                  <div className={cn(
                    "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-[10px] font-black shadow-sm ring-1 ring-inset",
                    m.role === 'user' 
                      ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 ring-white/10" 
                      : "bg-[#00BC7D] text-white ring-[#00BC7D]/50"
                  )}>
                    {m.role === 'user' ? 'YOU' : <Sparkles size={16} />}
                  </div>
                  <div className={cn(
                    "max-w-[85%] space-y-2",
                    m.role === 'user' ? "text-right" : "text-left"
                  )}>
                    <div className={cn(
                      "inline-block rounded-[1.25rem] px-5 py-4 text-[14px] font-medium leading-relaxed shadow-sm border whitespace-pre-wrap",
                      m.role === 'user' 
                        ? "bg-white dark:bg-zinc-800/10 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-tr-none"
                        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-tl-none border-l-[#00BC7D] border-l-4"
                    )}>
                      {m.content}
                    </div>
                  </div>
                </motion.div>
              ))
            )}

            {isLoading && (
              <div className="flex gap-6">
                <div className="w-9 h-9 rounded-xl bg-[#00BC7D] text-white flex items-center justify-center shrink-0 shadow-sm animate-pulse">
                  <Sparkles size={16} />
                </div>
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-[1.25rem] rounded-tl-none px-6 py-4 flex items-center gap-2 shadow-sm border-l-[#00BC7D] border-l-4">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                     THINKING
                     <span className="flex gap-1">
                        <span className="w-1 h-1 bg-[#00BC7D] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                        <span className="w-1 h-1 bg-[#00BC7D] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                        <span className="w-1 h-1 bg-[#00BC7D] rounded-full animate-bounce"></span>
                     </span>
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Dock */}
        <div className="absolute bottom-0 left-0 right-0 p-10 z-30 pointer-events-none">
          <div className="max-w-3xl mx-auto pointer-events-auto">
            <form onSubmit={handleFormSubmit}>
              <div className="relative flex items-center shadow-2xl shadow-zinc-200/50 dark:shadow-none bg-white dark:bg-[#121212] border border-zinc-200 dark:border-zinc-800 rounded-[1.5rem] focus-within:border-[#00BC7D] focus-within:ring-4 focus-within:ring-[#00BC7D]/5 transition-all overflow-hidden">
                <div className="pl-6 text-zinc-400">
                   <Command size={18} />
                </div>
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={isLoading}
                  placeholder="Ask a question or request an analysis..."
                  className="w-full bg-transparent h-16 px-4 text-[14px] font-medium outline-none placeholder:text-zinc-400 placeholder:font-normal"
                />
                <div className="pr-3 flex items-center gap-2">
                   <Button
                     type="submit"
                     disabled={isLoading || !input.trim()}
                     className="h-10 px-4 bg-[#00BC7D] hover:bg-[#00A36D] text-white rounded-xl flex items-center justify-center transition-all disabled:opacity-50 font-bold text-[10px] tracking-widest uppercase mr-1"
                   >
                     {isLoading ? <Loader2 size={16} className="animate-spin" /> : <>TRANSMIT <ChevronRight size={14} className="ml-1" /></>}
                   </Button>
                </div>
              </div>
            </form>
            <div className="mt-4 flex items-center justify-center gap-8 opacity-40">
               <div className="flex items-center gap-1.5 grayscale">
                  <Package size={12} />
                  <span className="text-[9px] font-black uppercase tracking-[0.2em]">Inventory Sync</span>
               </div>
               <div className="flex items-center gap-1.5 grayscale">
                  <Globe size={12} />
                  <span className="text-[9px] font-black uppercase tracking-[0.2em]">Market Access</span>
               </div>
               <div className="flex items-center gap-1.5 grayscale">
                  <FileText size={12} />
                  <span className="text-[9px] font-black uppercase tracking-[0.2em]">History Link</span>
               </div>
            </div>
          </div>
        </div>

      </main>

      {/* Rename Modal */}
      <AnimatePresence>
        {renamingSession && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRenamingSession(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl p-8"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold tracking-tight">Rename Analytics Chat</h3>
                <button 
                  onClick={() => setRenamingSession(null)}
                  className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                >
                  <X size={20} className="text-zinc-400" />
                </button>
              </div>
              
              <form onSubmit={renameSession} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">Session Title</label>
                  <input
                    autoFocus
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Enter new title..."
                    className="w-full h-14 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-5 text-sm font-semibold focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/5 transition-all outline-none"
                  />
                </div>
                
                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setRenamingSession(null)}
                    className="flex-1 h-12 rounded-xl text-xs font-bold uppercase tracking-widest border border-zinc-200 dark:border-zinc-800"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 h-12 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-[#00BC7D]/20 border-none"
                  >
                    Save Changes
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.05);
          border-radius: 10px;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
        }
      `}</style>
    </div>
  );
}
