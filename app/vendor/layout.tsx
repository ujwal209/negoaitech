import React from "react";
import Sidebar from "@/components/vendor/Sidebar";
import { getVendorProfile } from "../actions/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const data = await getVendorProfile();

  if (!data || data.profile?.role !== 'vendor') {
    redirect("/login");
  }

  const { profile, vendor } = data;

  return (
    <div className="flex flex-col lg:flex-row min-h-[100dvh] bg-zinc-50 dark:bg-[#050505]">
      {/* Sidebar - Handles its own collapsing state and takes space on desktop */}
      <Sidebar vendorData={vendor} profileData={profile} />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-[1600px] mx-auto min-h-full p-6 lg:p-10">
          {children}
        </div>
      </main>
    </div>
  );
}
