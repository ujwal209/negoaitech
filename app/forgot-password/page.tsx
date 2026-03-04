"use client";

import AuthLayout from "../components/AuthLayout";
import { Mail, ArrowRight, ArrowLeft, ShieldCheck, Lock, Eye, EyeOff } from "lucide-react";
import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { resetPasswordAction, updatePasswordWithOtp } from "../actions/auth";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(0); // 0: Email, 1: OTP & New Pass
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSendOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const toastId = toast.loading("Sending verification code...");
    const fd = new FormData(e.currentTarget);
    const res = await resetPasswordAction(fd);
    if (res?.success) {
      toast.success("Verification code sent to your email.", { id: toastId });
      setEmail(fd.get("email") as string);
      setStep(1);
    } else {
      toast.error(res?.error || "Failed to send code. Please try again.", { id: toastId });
    }
    setLoading(false);
  };

  const handleReset = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const toastId = toast.loading("Updating your password...");
    const res = await updatePasswordWithOtp(email, otp, newPassword);
    if (res?.success) {
      toast.success("Password updated successfully! Redirecting...", { id: toastId });
      setTimeout(() => {
        router.push("/login?message=Password reset successfully. Please sign in.");
      }, 1500);
    } else {
      toast.error(res?.error || "Reset failed. Please verify your code.", { id: toastId });
    }
    setLoading(false);
  };

  return (
    <AuthLayout 
      title="Secure account recovery" 
      subtitle="Recover your access securely to resume your business operations."
    >
      <Link 
        href="/login" 
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to log in
      </Link>

      <AnimatePresence mode="wait">
        {step === 0 ? (
          <motion.div 
            key="email"
            initial={{ opacity: 0, x: -20 }} 
            animate={{ opacity: 1, x: 0 }} 
            exit={{ opacity: 0, x: 20 }}
            className="space-y-8"
          >
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white mb-2">
                Forgot password?
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed max-w-sm">
                Enter your work email address, and we'll send you a verification code.
              </p>
            </div>

            

            <form className="space-y-6" onSubmit={handleSendOtp}>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Email address</label>
                <div className="relative group">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400 group-focus-within:text-[#00BC7D] transition-colors" />
                  <input type="email" name="email" placeholder="name@company.com" className="block w-full h-12 pl-11 pr-4 bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-zinc-800 focus:border-[#00BC7D] rounded-xl text-sm transition-all" required />
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full h-12 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#00BC7D]/25 active:scale-[0.98]">
                {loading ? "Sending..." : "Send Verification Code"}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div 
            key="reset"
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }} 
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div>
              <div className="h-12 w-12 bg-[#00BC7D]/10 rounded-2xl flex items-center justify-center text-[#00BC7D] mb-6">
                <ShieldCheck size={28} />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white mb-2">
                Reset Password
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                Enter the code sent to <span className="text-zinc-900 dark:text-white font-bold">{email}</span>
              </p>
            </div>

            

            <form className="space-y-6" onSubmit={handleReset}>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Verification Code</label>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="000000"
                  className="w-full h-14 text-center text-2xl font-black tracking-[0.5em] bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-zinc-800 focus:border-[#00BC7D] rounded-xl outline-none transition-all"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">New Password</label>
                <div className="relative group">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400 group-focus-within:text-[#00BC7D] transition-colors" />
                  <input type={showPassword ? "text" : "password"} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="At least 8 characters" className="block w-full h-12 pl-11 pr-12 bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-zinc-800 focus:border-[#00BC7D] rounded-xl text-sm transition-all" required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600">
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full h-12 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2 active:scale-[0.98]">
                {loading ? "Updating..." : "Update Password"}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthLayout>
  );
}
