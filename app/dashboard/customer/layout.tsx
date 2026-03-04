import React from "react";
import Sidebar from "@/components/customer/Sidebar";
import { getCustomerProfile } from "../../actions/auth";
import { redirect } from "next/navigation";


export const dynamic = "force-dynamic";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const data = await getCustomerProfile();

  if (!data || data.profile?.role !== 'customer') {
    redirect("/login");
  }

  const { profile, customer } = data;

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-zinc-50 dark:bg-[#050505]">
      {/* Sidebar - Handles its own collapsing state and takes space on desktop */}
      <Sidebar customerData={customer} profileData={profile} />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-[1600px] mx-auto min-h-full">
          {children}
        </div>
      </main>
    </div>
  );
}
