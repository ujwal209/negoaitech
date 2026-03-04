"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, 
  Users, 
  Store, 
  Truck, 
  BarChart3, 
  Settings, 
  Moon, 
  Sun, 
  LogOut, 
  User,
  ChevronLeft,
  ChevronRight,
  Layers,
  Bell
} from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

const menuItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, href: "/admin/dashboard" },
  { id: "pending", label: "Pending Approvals", icon: Bell, href: "/admin/approvals" },
  { id: "vendors", label: "Vendors", icon: Store, href: "/admin/vendors" },
  { id: "dealers", label: "Dealers", icon: Truck, href: "/admin/dealers" },
  { id: "analytics", label: "Analytics", icon: BarChart3, href: "/admin/analytics" },
  { id: "settings", label: "Settings", icon: Settings, href: "/admin/settings" },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <motion.div
      initial={false}
      animate={{ width: isCollapsed ? 80 : 280 }}
      className="relative h-screen bg-white dark:bg-[#0A0A0A] border-r border-zinc-200 dark:border-zinc-800 flex flex-col transition-all duration-300 z-50"
    >
      {/* Collapse Toggle */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-12 h-6 w-6 bg-[#00BC7D] rounded-full flex items-center justify-center text-white shadow-lg border-2 border-white dark:border-[#0A0A0A] z-50"
      >
        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
      </button>

      {/* Brand */}
      <div className="p-6 mb-4">
        <Link href="/admin/dashboard" className="flex items-center gap-3">
          <div className="h-10 w-10 bg-[#00BC7D] rounded-xl flex items-center justify-center shadow-lg shadow-[#00BC7D]/20 shrink-0">
            <Layers className="text-white w-6 h-6" />
          </div>
          {!isCollapsed && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white"
            >
              Nego AI
            </motion.span>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.id} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative",
                  isActive 
                    ? "bg-[#00BC7D]/10 text-[#00BC7D]" 
                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900"
                )}
              >
                <item.icon size={22} className={cn("shrink-0", isActive && "text-[#00BC7D]")} />
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="font-medium text-sm"
                  >
                    {item.label}
                  </motion.span>
                )}
                {/* Active Indicator Bar */}
                {isActive && (
                  <motion.div
                    layoutId="active-nav"
                    className="absolute left-0 w-1 h-6 bg-[#00BC7D] rounded-full"
                  />
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-3 mt-auto space-y-1">
        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all group"
        >
          <div className="shrink-0 relative">
            <AnimatePresence mode="wait">
              {theme === "dark" ? (
                <motion.div
                  key="moon"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                >
                  <Moon size={22} />
                </motion.div>
              ) : (
                <motion.div
                  key="sun"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                >
                  <Sun size={22} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {!isCollapsed && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-medium text-sm">
              {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </motion.span>
          )}
        </button>

        {/* Logout Button */}
        <button
          onClick={async () => {
            const { signOutAction } = await import("@/app/actions/auth");
            await signOutAction();
          }}
          className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-red-500 hover:bg-red-500/10 transition-all group"
        >
          <LogOut size={22} className="shrink-0" />
          {!isCollapsed && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-medium text-sm">
              Log Out
            </motion.span>
          )}
        </button>

        {/* User Profile Card */}
        <div className="pt-4 mt-4 border-t border-zinc-200 dark:border-zinc-800">
          <Link href="/admin/profile">
            <div className={cn(
                  "flex items-center gap-3 p-2 rounded-2xl hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all",
                  pathname === "/admin/profile" && "bg-zinc-100 dark:bg-zinc-900"
                )}>
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#00BC7D] to-emerald-400 p-[2px] shrink-0">
                <div className="h-full w-full rounded-[10px] bg-white dark:bg-zinc-900 flex items-center justify-center overflow-hidden">
                  <User size={20} className="text-zinc-400" />
                </div>
              </div>
              {!isCollapsed && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col overflow-hidden">
                  <span className="text-sm font-bold text-zinc-900 dark:text-white truncate">Admin User</span>
                  <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">Super Admin</span>
                </motion.div>
              )}
            </div>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
