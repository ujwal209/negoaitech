"use server";

import { getSupabaseAdmin } from "@/lib/supabase";
import { revalidatePath } from "next/cache";

export async function approveProfile(profileId: string) {
  const supabase = getSupabaseAdmin();

  const { error } = await supabase
    .from('profiles')
    .update({ is_approved: true })
    .eq('id', profileId);

  if (error) {
    console.error("Approve Error:", error.message);
    return { error: error.message };
  }

  revalidatePath("/admin/dashboard");
  return { success: true };
}

export async function rejectProfile(profileId: string) {
  const supabase = getSupabaseAdmin();

  // For rejection, we can either set is_approved to false (already is) or delete. 
  // User mentioned "deletes/flags record". Let's flag it or just delete to keep it clean.
  // Actually, let's just delete the profile record to allow them to retry or stays rejected.
  const { error } = await supabase
    .from('profiles')
    .delete()
    .eq('id', profileId);

  if (error) {
    console.error("Reject Error:", error.message);
    return { error: error.message };
  }

  revalidatePath("/admin/dashboard");
  return { success: true };
}

export async function getPendingProfiles() {
  const supabase = getSupabaseAdmin();
  
  // 1. Fetch pending profiles
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('is_approved', false)
    .in('role', ['vendor', 'dealer'])
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  // 2. Hydrate with business data
  const hydratedProfiles = await Promise.all(profiles.map(async (profile) => {
    const table = profile.role === 'vendor' ? 'vendors' : 'dealers';
    const { data: businessData } = await supabase
      .from(table)
      .select('*')
      .eq('id', profile.id)
      .single();
    
    return { ...profile, business: businessData };
  }));

  return hydratedProfiles;
}

export async function getEcosystemStats() {
  const supabase = getSupabaseAdmin();
  
  // 1. Total Users
  const { count: totalUsers } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true });

  // 2. Total Revenue (from paid transactions)
  const { data: revenueData } = await supabase
    .from('transactions')
    .select('amount')
    .eq('payment_status', 'paid');
  
  const totalRevenue = revenueData?.reduce((acc, curr) => acc + Number(curr.amount), 0) || 0;

  // 3. Pending Approvals
  const { count: pendingCount } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('is_approved', false)
    .in('role', ['vendor', 'dealer']);

  // 4. Active Nodes (Approved Vendors + Dealers)
  const { count: activeVendors } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('role', 'vendor')
    .eq('is_approved', true);

  const { count: activeDealers } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('role', 'dealer')
    .eq('is_approved', true);

  return {
    totalUsers: totalUsers || 0,
    totalRevenue,
    pendingCount: pendingCount || 0,
    activeNodes: (activeVendors || 0) + (activeDealers || 0),
    totalVendors: activeVendors || 0,
    totalDealers: activeDealers || 0
  };
}

export async function getNetworkGrowthData() {
  const supabase = getSupabaseAdmin();
  
  // Fetch creation dates for the last 6 months
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const { data: profiles } = await supabase
    .from('profiles')
    .select('created_at')
    .gte('created_at', sixMonthsAgo.toISOString());

  // Group by month
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentMonth = new Date().getMonth();
  const last6Months: { name: string; users: number }[] = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(currentMonth - i);
    const monthName = months[d.getMonth()];
    last6Months.push({ name: monthName, users: 0 });
  }

  profiles?.forEach(p => {
    const monthName = months[new Date(p.created_at).getMonth()];
    const entry = last6Months.find(m => m.name === monthName);
    if (entry) entry.users++;
  });

  return last6Months;
}

export async function getDetailedAnalytics() {
  const supabase = getSupabaseAdmin();

  // 1. Transaction Volume (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const { data: transactions } = await supabase
    .from('transactions')
    .select('amount, created_at, payment_status')
    .gte('created_at', thirtyDaysAgo.toISOString());

  // 2. Order Status Distribution
  const { data: orders } = await supabase
    .from('purchase_orders')
    .select('status');

  const statusCounts = orders?.reduce((acc: any, curr) => {
    acc[curr.status] = (acc[curr.status] || 0) + 1;
    return acc;
  }, {});

  // 3. Recent Bill Extractions
  const { data: bills } = await supabase
    .from('bill_extractions')
    .select('id, status, total_amount, created_at, confidence_score')
    .order('created_at', { ascending: false })
    .limit(10);

  return {
    transactions: transactions || [],
    statusDistribution: statusCounts || {},
    recentBills: bills || []
  };
}

export async function getVendors() {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('vendors')
    .select('*, profiles(full_name, email, created_at)')
    .order('joined_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function getDealers() {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('dealers')
    .select('*, profiles(full_name, email, created_at)')
    .order('joined_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function updateAdminProfile(formData: { full_name: string; email: string; avatar_url?: string }) {
  const supabase = getSupabaseAdmin();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) return { error: "Not authorized" };

  const { error } = await supabase
    .from('profiles')
    .update({ 
      full_name: formData.full_name,
      email: formData.email,
      avatar_url: formData.avatar_url,
      updated_at: new Date().toISOString()
    })
    .eq('id', user.id);

  if (error) return { error: error.message };
  
  revalidatePath("/admin/profile");
  return { success: true };
}export async function onboardEntity(data: {
  email: string;
  role: 'vendor' | 'dealer';
  full_name: string;
  business_name: string;
  owner_name: string;
  gstin: string;
  shop_address: string;
  latitude?: number;
  longitude?: number;
  avatar_url?: string;
}) {
  const supabase = getSupabaseAdmin();
  
  // 1. Create User in Auth
  const tempPassword = `NegoAI${Math.random().toString(36).slice(-4)}@2026`;
  
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: data.email,
    password: tempPassword,
    email_confirm: true,
    user_metadata: { role: data.role }
  });

  if (authError) {
    console.error("Auth Creation Error:", authError.message);
    return { error: authError.message };
  }

  const userId = authData.user.id;

  // 2. Create Profile
  const { error: profileError } = await supabase
    .from('profiles')
    .insert({
      id: userId,
      email: data.email,
      role: data.role,
      full_name: data.full_name,
      avatar_url: data.avatar_url,
      is_approved: true,
      onboarding_completed: true,
      is_verified: true
    });

  if (profileError) {
    console.error("Profile Creation Error:", profileError.message);
    return { error: profileError.message };
  }

  const commonData = {
    id: userId,
    business_name: data.business_name,
    owner_name: data.owner_name,
    gstin: data.gstin,
    shop_address: data.shop_address,
    latitude: data.latitude || 0,
    longitude: data.longitude || 0,
    avatar_url: data.avatar_url,
    status: 'approved'
  };

  // 3. Create Entity Record
  if (data.role === 'vendor') {
    const { error: vendorError } = await supabase
      .from('vendors')
      .insert(commonData);
    if (vendorError) {
      console.error("Vendor Table Error:", vendorError.message);
      return { error: vendorError.message };
    }
  } else if (data.role === 'dealer') {
    const { error: dealerError } = await supabase
      .from('dealers')
      .insert(commonData);
    if (dealerError) {
      console.error("Dealer Table Error:", dealerError.message);
      return { error: dealerError.message };
    }
  }

  revalidatePath(data.role === 'vendor' ? "/admin/vendors" : "/admin/dealers");
  return { success: true, tempPassword };
}
