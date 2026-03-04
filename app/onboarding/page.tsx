"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { 
  Building, 
  Store, 
  Truck, 
  UserCircle, 
  ArrowRight, 
  Building2, 
  MapPin, 
  Fingerprint, 
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Phone,
  Globe,
  UploadCloud,
  User,
  ArrowLeft,
  Settings
} from "lucide-react";
import { saveOnboardingDetails } from "../actions/auth";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CldUploadWidget } from "next-cloudinary";
import Background3D from "@/components/Background3D";

// Leaflet Map Picker (Dynamic Import to avoid SSR issues)
const MapPicker = dynamic(() => import("@/components/onboarding/MapPicker"), { 
  ssr: false,
  loading: () => <div className="h-[350px] w-full bg-zinc-100 dark:bg-zinc-900/50 animate-pulse rounded-2xl flex items-center justify-center text-zinc-400 font-semibold text-sm">Loading map...</div>
});

export default function OnboardingPage() {
  const [step, setStep] = useState(0); 
  const [role, setRole] = useState<'vendor' | 'dealer' | 'customer' | null>(null);
  const [loading, setLoading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [location, setLocation] = useState({ lat: 0, lng: 0 });
  const router = useRouter();

  const handleRoleSubmit = () => {
    if (role) setStep(1);
  };

  const handleFinalSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!role) return;
    setLoading(true);
    const toastId = toast.loading("Finalizing your account setup...");

    try {
      const formData = new FormData(e.currentTarget);
      const details = Object.fromEntries(formData.entries());
      
      const finalDetails = {
        ...details,
        avatarUrl,
        latitude: location.lat,
        longitude: location.lng
      };
      
      const res = await saveOnboardingDetails(role, finalDetails);

      if (res?.success) {
        toast.success("Account setup successful!", { id: toastId });
        // Small delay for the toast to be readable
        setTimeout(() => {
          if (role === 'customer') {
            router.push("/dashboard/customer");
          } else {
            router.push("/waiting-approval");
          }
        }, 1500);
      } else {
        toast.error(res?.error || "Account setup failed. Please try again.", { id: toastId });
      }
    } catch (err) {
      toast.error("An unexpected error occurred. Please contact support.", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { id: 'vendor', title: 'Wholesale Vendor', desc: 'Supplier and bulk inventory management', icon: Store },
    { id: 'dealer', title: 'Regional Dealer', desc: 'Local distribution and large-scale procurement', icon: Truck },
    { id: 'customer', title: 'Business Customer', desc: 'Retail store operations and direct purchasing', icon: UserCircle },
  ];

  const selectedRoleData = useMemo(() => roles.find(r => r.id === role), [role]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#0A0A0A] font-sans selection:bg-[#00BC7D]/30 overflow-x-hidden">
      <AnimatePresence mode="wait">
        {step === 0 ? (
          <motion.div
            key="step0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            className="min-h-screen flex flex-col items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-[#00BC7D]/5 dark:from-[#00BC7D]/5 via-transparent to-transparent relative overflow-hidden"
          >
            <Background3D />
            <div className="max-w-5xl w-full space-y-12 relative z-10">
              <div className="text-center space-y-6">
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="h-16 w-16 bg-[#00BC7D] rounded-2xl flex items-center justify-center shadow-xl shadow-[#00BC7D]/20 mx-auto"
                >
                  <Building className="text-white w-8 h-8" />
                </motion.div>
                <div className="space-y-3">
                  <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-zinc-900 dark:text-white">
                    Tell us about your <span className="text-[#00BC7D]">business</span>
                  </h1>
                  <p className="text-zinc-500 dark:text-zinc-400 text-lg max-w-2xl mx-auto">Select the account type that best describes your operations on our platform.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {roles.map((item, idx) => (
                  <motion.button
                    key={item.id}
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    onClick={() => setRole(item.id as any)}
                    className={`group relative p-8 rounded-3xl border-2 text-left transition-all duration-300 flex flex-col h-full ${
                      role === item.id 
                        ? 'border-[#00BC7D] bg-white dark:bg-zinc-900 shadow-xl shadow-[#00BC7D]/10' 
                        : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 hover:border-zinc-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <div className={`h-14 w-14 rounded-2xl mb-6 flex items-center justify-center transition-all ${
                      role === item.id ? 'bg-[#00BC7D] text-white' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'
                    }`}>
                      <item.icon className="w-7 h-7" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold mb-2 text-zinc-900 dark:text-white">{item.title}</h3>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">{item.desc}</p>
                    </div>
                    {role === item.id && (
                      <motion.div layoutId="check" className="absolute top-6 right-6 h-6 w-6 bg-[#00BC7D] rounded-full flex items-center justify-center shadow-md">
                        <CheckCircle2 size={14} className="text-white" />
                      </motion.div>
                    )}
                  </motion.button>
                ))}
              </div>

              <div className="flex justify-center pt-8">
                <button
                  disabled={!role}
                  onClick={handleRoleSubmit}
                  className="h-14 px-12 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-semibold text-base transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 disabled:hover:translate-y-0 flex items-center gap-3"
                >
                  Continue <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="step1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col lg:flex-row min-h-screen"
          >
            {/* Left Panel: Branding & Profile Image */}
            <div className="lg:w-[400px] xl:w-[450px] lg:h-screen lg:sticky lg:top-0 bg-white dark:bg-zinc-950 p-8 lg:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 shrink-0">
               <div className="relative z-10">
                  <button onClick={() => setStep(0)} className="mb-10 flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors">
                     <ArrowLeft size={16} />
                     Back to roles
                  </button>
                  
                  <div className="space-y-4">
                    <div className="h-12 w-12 bg-[#00BC7D]/10 rounded-xl flex items-center justify-center text-[#00BC7D]">
                      {selectedRoleData?.icon && <selectedRoleData.icon size={24} />}
                    </div>
                    <h2 className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">Setup your {role} profile</h2>
                    <p className="text-zinc-500 dark:text-zinc-400 text-base leading-relaxed">Provide your business details and location to complete your registration.</p>
                  </div>
               </div>

               <div className="relative z-10 space-y-6 mt-10 lg:mt-0">
                  <div className="p-6 bg-zinc-50 dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-5">
                    <div className="flex items-center justify-between">
                       <h4 className="text-sm font-semibold text-zinc-900 dark:text-white">Profile Picture</h4>
                    </div>
                    
                    <CldUploadWidget 
                      uploadPreset="ml_default"
                      onSuccess={(result: any) => {
                        setAvatarUrl(result.info.secure_url);
                        toast.success("Image uploaded successfully");
                      }}
                    >
                      {({ open }) => (
                         <button 
                           onClick={() => open()}
                           type="button" 
                           className="w-full flex flex-col items-center justify-center border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-2xl h-48 hover:border-[#00BC7D] hover:bg-[#00BC7D]/5 transition-all group overflow-hidden relative bg-white dark:bg-zinc-950"
                         >
                           {avatarUrl ? (
                             <>
                               <img src={avatarUrl} alt="Avatar" className="absolute inset-0 w-full h-full object-cover" />
                               <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white font-medium text-sm">Change Image</div>
                             </>
                           ) : (
                             <>
                               <div className="h-10 w-10 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-3 group-hover:bg-[#00BC7D] group-hover:text-white transition-colors">
                                 <UploadCloud size={20} className="text-zinc-500 group-hover:text-white" />
                               </div>
                               <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400 group-hover:text-[#00BC7D] transition-colors">Upload Company Logo</span>
                             </>
                           )}
                         </button>
                      )}
                    </CldUploadWidget>
                    <p className="text-xs text-zinc-500 text-center">Recommended size: 500x500px</p>
                  </div>
               </div>
            </div>

            {/* Right Panel: Scrollable Form */}
            <div className="flex-1 p-6 lg:p-16 overflow-y-auto custom-scrollbar">
              <form onSubmit={handleFinalSubmit} className="max-w-2xl mx-auto space-y-10">
                <div className="space-y-8">
                  <div className="space-y-3 border-b border-zinc-200 dark:border-zinc-800 pb-4">
                     <h3 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                        <Settings className="text-[#00BC7D]" size={20} />
                        Business Details
                     </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {role !== 'customer' ? (
                      <>
                        <div className="space-y-2 col-span-2 md:col-span-1">
                           <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Business Name</label>
                           <div className="relative">
                             <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                             <input required name="businessName" placeholder="e.g. Acme Corp" className="w-full h-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-11 pr-4 text-sm focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 transition-all outline-none" />
                           </div>
                        </div>

                        <div className="space-y-2 col-span-2 md:col-span-1">
                           <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Owner Name</label>
                           <div className="relative">
                             <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                             <input required name="ownerName" placeholder="Jane Doe" className="w-full h-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-11 pr-4 text-sm focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 transition-all outline-none" />
                           </div>
                        </div>

                        <div className="space-y-2 col-span-2">
                           <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">GSTIN / Tax ID</label>
                           <div className="relative">
                             <Fingerprint className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                             <input required name="gstin" placeholder="Enter Registration Number" className="w-full h-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-11 pr-4 text-sm focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 transition-all outline-none" />
                           </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="space-y-2 col-span-2 md:col-span-1">
                           <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Full Name</label>
                           <div className="relative">
                             <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                             <input required name="fullName" placeholder="Jane Doe" className="w-full h-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-11 pr-4 text-sm focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 transition-all outline-none" />
                           </div>
                        </div>

                        <div className="space-y-2 col-span-2 md:col-span-1">
                           <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Phone Number</label>
                           <div className="relative">
                             <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                             <input required name="phoneNumber" placeholder="+1 (555) 000-0000" className="w-full h-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-11 pr-4 text-sm focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 transition-all outline-none" />
                           </div>
                        </div>

                        <div className="space-y-2 col-span-2 md:col-span-1">
                           <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">State / Province</label>
                           <div className="relative">
                             <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                             <input required name="state" placeholder="State/Region" className="w-full h-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-11 pr-4 text-sm focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 transition-all outline-none" />
                           </div>
                        </div>

                        <div className="space-y-2 col-span-2 md:col-span-1">
                           <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">City</label>
                           <div className="relative">
                             <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                             <input required name="city" placeholder="City" className="w-full h-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-11 pr-4 text-sm focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 transition-all outline-none" />
                           </div>
                        </div>
                      </>
                    )}

                    <div className="col-span-2 space-y-4 pt-6">
                       <h3 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-4">
                          <MapPin className="text-[#00BC7D]" size={20} />
                          Location
                       </h3>
                       
                       <div className="space-y-4">
                          <p className="text-sm text-zinc-500">Provide your address and accurately pin your location on the map.</p>
                          
                          <div className="space-y-2">
                             <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Street Address</label>
                             <div className="relative">
                               <MapPin className="absolute left-3.5 top-3.5 text-zinc-400" size={18} />
                               <textarea required name="address" rows={3} placeholder="Full address details..." className="w-full pt-3.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-11 pr-4 text-sm focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 transition-all outline-none resize-none"></textarea>
                             </div>
                          </div>
                          
                          <div className="mt-4 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
                             <MapPicker onLocationSelect={(lat, lng) => setLocation({ lat, lng })} />
                          </div>
                       </div>
                    </div>
                  </div>

                  <div className="p-4 bg-[#00BC7D]/5 dark:bg-[#00BC7D]/10 rounded-xl border border-[#00BC7D]/20 flex items-start gap-3 mt-8">
                    <ShieldCheck className="text-[#00BC7D] shrink-0 mt-0.5" size={20} />
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">By creating an account, you agree to our Terms of Service and Privacy Policy. Information provided is securely stored.</p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full h-14 bg-[#00BC7D] hover:bg-[#009b67] text-white rounded-xl font-bold text-base transition-all shadow-lg active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 mt-4"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="animate-spin" size={20} />
                        Processing...
                      </>
                    ) : (
                      <>
                        Complete Setup <ArrowRight size={20} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
