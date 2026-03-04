"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from "next-themes";
import { Moon, Sun, Layers, Menu, X, ChevronDown, User as UserIcon, LogOut, LayoutDashboard, Settings } from 'lucide-react';
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { createBrowserSupabaseClient } from "@/lib/supabase";
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const navLinks = [
  { name: "Platform", href: "#platform" },
  { name: "Ecosystem", href: "#ecosystem" },
  { name: "Metrics", href: "#metrics" },
  { name: "Enterprise", href: "#enterprise" },
];

export default function Navbar() {
  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const { theme, setTheme } = useTheme();
  const supabase = createBrowserSupabaseClient();
  const router = useRouter();

  // Handle hydration mismatch and scroll state
  useEffect(() => {
    setMounted(true);
    
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        setProfile(profileData);
      }
    };

    checkUser();

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    router.refresh();
  };

  if (!mounted) return null;

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          isScrolled 
            ? "bg-white/80 dark:bg-[#050505]/80 backdrop-blur-xl border-b border-zinc-200 dark:border-zinc-800 shadow-sm" 
            : "bg-transparent border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          
          {/* LOGO */}
          <div className="flex items-center gap-3 cursor-pointer">
            <div className="w-9 h-9 bg-[#00BC7D] rounded-xl flex items-center justify-center shadow-lg shadow-[#00BC7D]/20">
              <Layers className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Nego AI
            </span>
          </div>
          
          {/* DESKTOP LINKS (Centered) */}
          <nav className="hidden md:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
            {navLinks.map((link) => (
              <a 
                key={link.name}
                href={link.href} 
                className="text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors flex items-center gap-1 group"
              >
                {link.name}
                {link.name === "Platform" && (
                  <ChevronDown className="w-3 h-3 opacity-50 group-hover:opacity-100 transition-opacity" />
                )}
              </a>
            ))}
          </nav>

          {/* DESKTOP ACTIONS (Right) */}
          <div className="hidden md:flex items-center gap-4">
            
            {/* Theme Toggle */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="w-10 h-10 rounded-full text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                  <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                  <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                  <span className="sr-only">Toggle theme</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-white dark:bg-[#0A0A0A] border-zinc-200 dark:border-zinc-800 rounded-xl shadow-xl">
                <DropdownMenuItem onClick={() => setTheme("light")} className="cursor-pointer rounded-lg focus:bg-zinc-100 dark:focus:bg-zinc-800">Light</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("dark")} className="cursor-pointer rounded-lg focus:bg-zinc-100 dark:focus:bg-zinc-800">Dark</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme("system")} className="cursor-pointer rounded-lg focus:bg-zinc-100 dark:focus:bg-zinc-800">System</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="h-5 w-px bg-zinc-200 dark:bg-zinc-800 mx-1"></div>
            
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0 overflow-hidden border border-zinc-200 dark:border-zinc-800">
                    {profile?.avatar_url ? (
                      <img src={profile.avatar_url} alt="Avatar" className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full bg-[#00BC7D]/10 flex items-center justify-center text-[#00BC7D]">
                        <UserIcon size={20} />
                      </div>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-white dark:bg-[#0A0A0A] border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-2">
                  <div className="px-3 py-2 mb-2">
                    <p className="text-sm font-bold text-zinc-900 dark:text-white truncate">{profile?.full_name || user.email}</p>
                    <p className="text-xs text-zinc-500 truncate">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator className="bg-zinc-100 dark:bg-zinc-900" />
                  <DropdownMenuItem asChild>
                    <Link href="/admin/dashboard" className="cursor-pointer rounded-xl flex items-center gap-2 px-3 py-2.5 text-sm font-medium focus:bg-zinc-100 dark:focus:bg-zinc-900">
                      <LayoutDashboard size={16} className="text-[#00BC7D]" />
                      Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/admin/profile" className="cursor-pointer rounded-xl flex items-center gap-2 px-3 py-2.5 text-sm font-medium focus:bg-zinc-100 dark:focus:bg-zinc-900">
                      <Settings size={16} className="text-zinc-400" />
                      Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-zinc-100 dark:bg-zinc-900" />
                  <DropdownMenuItem onClick={handleLogout} className="cursor-pointer rounded-xl flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-red-500 focus:bg-red-50 dark:focus:bg-red-500/10">
                    <LogOut size={16} />
                    Log Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors">
                  Sign In
                </Link>
                
                <Link href="/signup">
                  <Button className="bg-[#00BC7D] hover:bg-[#00a36c] text-white rounded-full px-6 h-10 font-medium transition-all shadow-lg shadow-[#00BC7D]/25">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* MOBILE MENU TOGGLE */}
          <div className="flex md:hidden items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-zinc-900 dark:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
          </div>
        </div>
      </motion.header>

      {/* MOBILE MENU DROPDOWN */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-20 z-40 bg-white dark:bg-[#050505] border-b border-zinc-200 dark:border-zinc-800 shadow-2xl md:hidden"
          >
            <div className="flex flex-col px-6 py-8 gap-6">
              {navLinks.map((link) => (
                <a 
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-lg font-medium text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-900 pb-4"
                >
                  {link.name}
                </a>
              ))}
              
              <div className="flex items-center justify-between pt-4">
                <span className="text-sm font-medium text-zinc-500">Theme</span>
                <div className="flex gap-2 bg-zinc-100 dark:bg-zinc-900 p-1 rounded-full">
                  <button onClick={() => setTheme('light')} className={`p-2 rounded-full ${theme === 'light' ? 'bg-white shadow-sm text-zinc-900' : 'text-zinc-500'}`}><Sun size={16} /></button>
                  <button onClick={() => setTheme('dark')} className={`p-2 rounded-full ${theme === 'dark' ? 'bg-zinc-800 shadow-sm text-white' : 'text-zinc-500'}`}><Moon size={16} /></button>
                </div>
              </div>

               <div className="flex flex-col gap-3 pt-4">
                {user ? (
                  <>
                    <Link href="/admin/dashboard" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full rounded-full h-12 border-zinc-200 dark:border-zinc-800 flex items-center gap-2">
                        <LayoutDashboard size={18} className="text-[#00BC7D]" />
                        Dashboard
                      </Button>
                    </Link>
                    <Button onClick={handleLogout} className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-full h-12 transition-all flex items-center justify-center gap-2">
                      <LogOut size={18} />
                      Log Out
                    </Button>
                  </>
                ) : (
                  <>
                    <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full rounded-full h-12 border-zinc-200 dark:border-zinc-800">
                        Sign In
                      </Button>
                    </Link>
                    <Link href="/signup" onClick={() => setMobileMenuOpen(false)}>
                      <Button className="w-full bg-[#00BC7D] hover:bg-[#00a36c] text-white rounded-full h-12 shadow-lg shadow-[#00BC7D]/20">
                        Get Started
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}