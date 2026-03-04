"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { 
  LayoutGrid, 
  Box, 
  FileScan, 
  ShoppingBag, 
  Sparkles, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  Layers,
  CheckCircle,
  Menu,
  X,
  Moon,
  Sun,
  Clock,
  TrendingUp,
  UserCircle
} from "lucide-react";
import { useTheme } from "next-themes";
import { signOutAction } from "@/app/actions/auth";
import { toast } from "sonner";

interface SidebarProps {
  vendorData: any;
  profileData: any;
}

const navItems = [
  { label: "Dashboard", icon: LayoutGrid, href: "/vendor/dashboard" },
  { label: "Inventory", icon: Box, href: "/vendor/inventory" },
  { label: "Bill Extraction", icon: FileScan, href: "/vendor/extract" },
  { label: "Extraction History", icon: Clock, href: "/vendor/history" },
  { label: "Orders", icon: ShoppingBag, href: "/vendor/orders" },
  { label: "Sales", icon: TrendingUp, href: "/vendor/sales" },
  { label: "AI Insights", icon: Sparkles, href: "/vendor/insights", isPremium: true },
];

const secondaryNav = [
  { label: "Profile", icon: UserCircle, href: "/vendor/profile" },
];

export default function Sidebar({ vendorData, profileData }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    const toastId = toast.loading("Ending session securely...");
    try {
      await signOutAction();
      toast.success("See you soon!", { id: toastId });
    } catch {
      window.location.href = "/login";
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full py-6 px-4">
      {/* Header & Theme Toggle */}
      <div className={cn(
        "flex items-center justify-between mb-10 px-2 transition-all duration-300",
        isCollapsed ? "flex-col gap-4" : "flex-row"
      )}>
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-10 w-10 bg-[#00BC7D]/10 rounded-xl flex-shrink-0">
            <Layers className="w-6 h-6 text-[#00BC7D]" />
          </div>
          {!isCollapsed && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }} 
              animate={{ opacity: 1, x: 0 }}
              className="flex flex-col"
            >
              <span className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-white leading-none">Nego AI</span>
              <span className="text-[10px] font-semibold text-[#00BC7D] uppercase tracking-wider mt-1 bg-[#00BC7D]/10 px-2.5 py-0.5 rounded-full w-fit">Portal</span>
            </motion.div>
          )}
        </div>

        {mounted && (
          <button 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="h-9 w-9 flex items-center justify-center rounded-xl bg-zinc-50 dark:bg-zinc-900 hover:text-[#00BC7D] border border-zinc-100 dark:border-zinc-800 transition-all shrink-0 active:scale-95 shadow-sm"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5 px-0.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "relative flex items-center gap-3 px-3 py-3 rounded-2xl transition-all group",
                isActive 
                  ? 'bg-[#00BC7D]/10 text-[#00BC7D]' 
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-900/50',
                isCollapsed && "justify-center"
              )}
            >
              <item.icon className={cn("w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110", isActive && "text-[#00BC7D]")} />
              {!isCollapsed && <span className="text-sm font-semibold tracking-tight">{item.label}</span>}
              {item.isPremium && !isCollapsed && <Sparkles className="w-3 h-3 text-[#00BC7D] ml-auto animate-pulse" />}
              {isActive && (
                <motion.div 
                  layoutId="activeIndicator"
                  className="absolute left-0 w-1 h-6 bg-[#00BC7D] rounded-r-full"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions & Profile */}
      <div className="mt-auto space-y-6">
        <div className="space-y-1 pt-4 border-t border-zinc-200/50 dark:border-zinc-800/50">
          {secondaryNav.map((item) => (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-3 rounded-2xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 transition-all",
                isCollapsed && "justify-center"
              )}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span className="text-sm font-semibold tracking-tight">{item.label}</span>}
            </Link>
          ))}
          
          <button 
            onClick={handleLogout}
            disabled={isLoggingOut}
            className={cn(
              "flex items-center gap-3 px-3 py-3 rounded-2xl text-zinc-500 hover:text-red-500 hover:bg-red-500/5 transition-all w-full",
              isCollapsed && "justify-center",
              isLoggingOut && "opacity-50"
            )}
          >
            <LogOut size={18} className={cn(isLoggingOut && "animate-pulse")} />
            {!isCollapsed && <span className="text-sm font-semibold tracking-tight">Sign Out</span>}
          </button>
        </div>

        <div className={cn(
          "flex items-center gap-3 p-3 rounded-[24px] bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800/50 transition-all shadow-sm",
          isCollapsed ? "justify-center p-2" : "px-3.5"
        )}>
          <div className="relative shrink-0">
            <img 
              src={vendorData?.avatar_url || profileData?.avatar_url || "https://avatar.vercel.sh/nego"} 
              alt="Profile" 
              className="h-9 w-9 rounded-xl object-cover ring-2 ring-white dark:ring-zinc-900"
            />
            {profileData?.is_approved && (
               <div className="absolute -bottom-1 -right-1 bg-[#00BC7D] rounded-full p-0.5 border-2 border-white dark:border-zinc-900 shadow-sm">
                 <CheckCircle className="w-2.5 h-2.5 text-white" />
               </div>
            )}
          </div>
          {!isCollapsed && (
            <div className="flex flex-col min-w-0 flex-1 overflow-hidden">
              <span className="text-[13px] font-bold truncate text-zinc-900 dark:text-white leading-tight">
                {vendorData?.business_name || profileData?.full_name || "Nego Vendor"}
              </span>
              <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold truncate leading-tight mt-0.5 tracking-wide">
                {profileData?.email || "vendor@negoai.com"}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Trigger */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button 
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="p-3 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-lg text-zinc-600 dark:text-zinc-300 transition-all active:scale-95"
        >
          {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside 
        className={`hidden lg:flex sticky left-0 top-0 h-screen bg-white/70 dark:bg-[#0A0A0A]/70 backdrop-blur-3xl border-r border-zinc-200/80 dark:border-zinc-800/80 transition-all duration-500 z-40 ${isCollapsed ? 'w-[88px]' : 'w-[280px]'}`}
      >
        <SidebarContent />
        
        {/* Collapse Toggle */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-10 h-6 w-6 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-full flex items-center justify-center text-zinc-500 hover:text-[#00BC7D] shadow-md transition-all active:scale-90 z-50"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </aside>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            />
            <motion.aside 
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="lg:hidden fixed left-0 top-0 h-screen w-[280px] bg-white dark:bg-[#0A0A0A] border-r border-zinc-200 dark:border-zinc-800 z-50 pt-16"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
