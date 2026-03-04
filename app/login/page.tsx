"use client";

import React, { useState } from "react";
import AuthLayout from "../components/AuthLayout";
import { Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInAction } from "../actions/auth";
import { toast } from "sonner";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (formData: FormData) => {
    setLoading(true);
    const toastId = toast.loading("Verifying your credentials...");
    try {
      const result = await signInAction(formData);
      if (result && result.error) {
        toast.error(result.error, { id: toastId });
        setLoading(false);
      } else if (result && result.success) {
        toast.success("Identity verified! Redirecting...", { id: toastId });
        
        // Wait 1.2s so the toast is visible
        setTimeout(() => {
          if (result.role === 'admin') {
            router.push("/admin/dashboard");
          } else if (!result.onboardingCompleted) {
            router.push("/onboarding");
          } else if (!result.isApproved && result.role !== 'customer') {
            router.push("/waiting-approval");
          } else {
            switch (result.role) {
              case 'vendor': router.push("/vendor/dashboard"); break;
              case 'dealer': router.push("/dealer/dashboard"); break;
              case 'customer': router.push("/dashboard/customer"); break;
              default: router.push("/");
            }
          }
        }, 1200);
      }
    } catch (err) {
      toast.error("An unexpected error occurred. Please try again.", { id: toastId });
      setLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Access your platform" 
      subtitle="Sign in to your dashboard to manage negotiations and inventory."
    >
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white mb-2">
          Welcome back
        </h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-sm">
          Please enter your credentials to access your account.
        </p>
      </div>

      <form className="space-y-5" action={handleLogin}>
        {/* Email Input */}
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Email address
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-zinc-400 group-focus-within:text-[#00BC7D] transition-colors" />
            </div>
            <input
              type="email"
              name="email"
              placeholder="name@company.com"
              className="block w-full h-12 pl-11 pr-4 bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-zinc-800 focus:border-[#00BC7D] dark:focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 rounded-xl text-sm transition-all text-zinc-900 dark:text-white outline-none placeholder:text-zinc-400"
              required
              disabled={loading}
            />
          </div>
        </div>

        {/* Password Input */}
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Password
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-zinc-400 group-focus-within:text-[#00BC7D] transition-colors" />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="••••••••"
              className="block w-full h-12 pl-11 pr-12 bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-zinc-800 focus:border-[#00BC7D] dark:focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 rounded-xl text-sm transition-all text-zinc-900 dark:text-white outline-none placeholder:text-zinc-400"
              required
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <label className="flex items-center gap-2 cursor-pointer group">
            <div className="relative flex items-center justify-center">
              <input type="checkbox" className="peer sr-only" disabled={loading} />
              <div className="w-4 h-4 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-[#0A0A0A] peer-checked:bg-[#00BC7D] peer-checked:border-[#00BC7D] transition-all"></div>
              <svg className="absolute w-2.5 h-2.5 text-white pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" viewBox="0 0 14 10" fill="none">
                <path d="M1 5L4.5 8.5L13 1" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200 transition-colors">
              Remember me
            </span>
          </label>
          <Link href="/forgot-password" className="text-sm font-semibold text-[#00BC7D] hover:text-[#009b67] transition-colors">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="group relative w-full h-12 bg-[#00BC7D] hover:bg-[#00A86F] text-white rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 mt-4 shadow-lg shadow-[#00BC7D]/25 active:scale-[0.98] overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="relative z-10 flex items-center gap-2">
            {loading ? "Signing in..." : "Sign In"}
            {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
          </span>
          <div className="absolute inset-0 h-full w-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
        </button>
      </form>

      <p className="mt-8 text-center text-sm font-medium text-zinc-600 dark:text-zinc-400">
        Don't have an account?{" "}
        <Link href="/signup" className="font-semibold text-[#00BC7D] hover:underline hover:text-[#009b67] transition-colors">
          Create one now
        </Link>
      </p>

      {/* Styles for shimmer in this local scope */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes shimmer {
          100% {
            transform: translateX(100%);
          }
        }
      `}} />
    </AuthLayout>
  );
}
