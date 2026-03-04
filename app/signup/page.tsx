"use client";

import React, { useState } from "react";
import AuthLayout from "../components/AuthLayout";
import { Mail, Lock, User, ArrowRight, Eye, EyeOff, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { signUpStep1, completeSignUpAction } from "../actions/auth";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function SignupPage() {
  const [step, setStep] = useState(0); // 0: Details, 1: OTP
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<any>(null);
  const [otp, setOtp] = useState("");
  const router = useRouter();

  const handleSignupStep1 = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const toastId = toast.loading("Creating your account...");
    const fd = new FormData(e.currentTarget);
    const result = await signUpStep1(fd);
    
    if (result && 'error' in result) {
      toast.error(result.error || "Failed to create account. Please try again.", { id: toastId });
    } else {
      setFormData({
        email: fd.get("email"),
        password: fd.get("password"),
        fullName: fd.get("fullName")
      });
      toast.success("Verification code sent to your email.", { id: toastId });
      setStep(1);
    }
    setLoading(false);
  };

  const handleVerifyOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const toastId = toast.loading("Verifying your account...");
    
    const fd = new FormData();
    fd.append("email", formData.email);
    fd.append("password", formData.password);
    fd.append("fullName", formData.fullName);

    const result = await completeSignUpAction(fd, otp);

    if (result && 'error' in result) {
      toast.error(result.error || "Invalid verification code", { id: toastId });
    } else {
      toast.success("Account verified successfully! Redirecting...", { id: toastId });
      setTimeout(() => {
        router.push("/login?message=Account verified successfully. Please sign in.");
      }, 1500);
    }
    setLoading(false);
  };

  return (
    <AuthLayout 
      title="Join the enterprise platform" 
      subtitle="Join the premier business negotiation and inventory management network."
    >
      <AnimatePresence mode="wait">
        {step === 0 ? (
          <motion.div
            key="step0"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <div className="mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white mb-2">
                Create your profile
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                Register to start managing your operations on Nego AI.
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleSignupStep1}>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Full Name</label>
                <div className="relative group">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400 group-focus-within:text-[#00BC7D] transition-colors" />
                  <input type="text" name="fullName" placeholder="John Doe" className="block w-full h-12 pl-11 pr-4 bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-zinc-800 focus:border-[#00BC7D] rounded-xl text-sm transition-all" required disabled={loading} />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Work Email</label>
                <div className="relative group">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400 group-focus-within:text-[#00BC7D] transition-colors" />
                  <input type="email" name="email" placeholder="name@company.com" className="block w-full h-12 pl-11 pr-4 bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-zinc-800 focus:border-[#00BC7D] rounded-xl text-sm transition-all" required disabled={loading} />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400 group-focus-within:text-[#00BC7D] transition-colors" />
                  <input type={showPassword ? "text" : "password"} name="password" placeholder="Make it strong" className="block w-full h-12 pl-11 pr-12 bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-zinc-800 focus:border-[#00BC7D] rounded-xl text-sm transition-all" required disabled={loading} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full h-12 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2 mt-6 active:scale-[0.98] disabled:opacity-50">
                {loading ? "Sending code..." : "Sign Up"}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <div className="mb-8">
              <div className="h-12 w-12 bg-[#00BC7D]/10 rounded-2xl flex items-center justify-center text-[#00BC7D] mb-6">
                <ShieldCheck size={28} />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white mb-2">
                Verify your email
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                We've sent a 6-digit code to <span className="text-zinc-900 dark:text-white font-bold">{formData?.email}</span>
              </p>
            </div>

            <form className="space-y-6" onSubmit={handleVerifyOtp}>
              <div className="flex justify-between gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="000000"
                  className="w-full h-16 text-center text-3xl font-black tracking-[1em] pl-[0.5em] bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-zinc-800 focus:border-[#00BC7D] rounded-2xl outline-none transition-all"
                  required
                />
              </div>

              <button type="submit" disabled={loading} className="w-full h-14 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-2xl font-bold transition-all shadow-xl shadow-[#00BC7D]/20 active:scale-[0.98] flex items-center justify-center gap-2">
                {loading ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}><ShieldCheck size={20} /></motion.div> : "Verify & Create Account"}
              </button>
              
              <button 
                type="button" 
                onClick={() => setStep(0)}
                className="w-full text-center text-sm font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
                disabled={loading}
              >
                Go back to details
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-8 text-center text-sm font-medium text-zinc-600 dark:text-zinc-400">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-[#00BC7D] hover:underline transition-colors">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
