"use server";

import { getSupabaseAdmin } from "@/lib/supabase";
import { redirect } from "next/navigation";
import { sendOtpEmail } from "@/lib/mail";
import { createClient } from "@/lib/supabase/server";

export type ActionResponse = {
  error?: string;
  success?: boolean;
  role?: string;
  isApproved?: boolean;
  onboardingCompleted?: boolean;
} | void;

export async function sendOtpAction(email: string): Promise<ActionResponse> {
  const supabase = getSupabaseAdmin();
  
  // 1. Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

  // 2. Store in verification_codes
  const { error } = await supabase
    .from('verification_codes')
    .insert({
      email,
      code: otp,
      expires_at: expiresAt.toISOString()
    });

  if (error) {
    console.error("OTP Error:", error.message);
    return { error: "Failed to create verification code." };
  }

  // 3. Send via Nodemailer
  const mailRes = await sendOtpEmail(email, otp);
  
  if (!mailRes.success) {
     return { error: "Failed to send email. Check SMTP configuration." };
  }

  console.log(`[AUTH] Verification code for ${email}: ${otp}`);
  
  return { success: true };
}

export async function verifyOtpAction(email: string, code: string): Promise<{ success: boolean; error?: string }> {
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from('verification_codes')
    .select('*')
    .eq('email', email)
    .eq('code', code)
    .gt('expires_at', new Date().toISOString())
    .maybeSingle();

  if (error || !data) {
    return { success: false, error: "Invalid or expired verification code." };
  }

  // Delete the used code
  await supabase.from('verification_codes').delete().eq('id', data.id);

  return { success: true };
}

export async function signUpStep1(formData: FormData): Promise<ActionResponse> {
  const email = formData.get("email") as string;
  // Just send OTP and keep them on a verification screen
  const res = await sendOtpAction(email);
  return res;
}

export async function completeSignUpAction(formData: FormData, otp: string): Promise<ActionResponse> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const fullName = formData.get("fullName") as string;

  const verification = await verifyOtpAction(email, otp);
  if (!verification.success) {
    return { error: verification.error };
  }

  const supabase = getSupabaseAdmin();

  const { error: authError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName }
  });

  if (authError) {
    return { error: authError.message };
  }

  return { success: true };
}

export async function signInAction(formData: FormData): Promise<ActionResponse> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError) return { error: authError.message };

  const userId = authData.user?.id;
  if (!userId) return { error: "User authentication failed" };

  const adminClient = getSupabaseAdmin();
  const { data: profile } = await adminClient
    .from('profiles')
    .select('role, is_approved, onboarding_completed')
    .eq('id', userId)
    .single();

  if (!profile) {
    return { success: true, onboardingCompleted: false };
  }

  return {
    success: true,
    role: profile.role,
    isApproved: profile.is_approved,
    onboardingCompleted: profile.onboarding_completed
  };
}

export async function resetPasswordAction(formData: FormData): Promise<ActionResponse> {
  const email = formData.get("email") as string;
  return await sendOtpAction(email);
}

export async function updatePasswordWithOtp(email: string, otp: string, newPassword: string): Promise<ActionResponse> {
  const verification = await verifyOtpAction(email, otp);
  if (!verification.success) return { error: verification.error };

  const supabase = getSupabaseAdmin();
  
  // Find user by email
  const { data: userData } = await supabase.auth.admin.listUsers();
  const user = userData.users.find(u => u.email === email);

  if (!user) return { error: "User not found." };

  const { error } = await supabase.auth.admin.updateUserById(user.id, {
    password: newPassword
  });

  if (error) return { error: error.message };
  return { success: true };
}

export async function saveOnboardingDetails(role: string, details: any): Promise<ActionResponse> {
  const cookieClient = await createClient();
  const { data: { user } } = await cookieClient.auth.getUser();
  if (!user) return { error: "Authentication session not found. Please log in again." };

  const supabase = getSupabaseAdmin();
  try {
    // 1. Finalize Profile (Use upsert to ensure row exists)
    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        email: user.email, // Required by schema
        role,
        onboarding_completed: true,
        is_approved: role === 'customer',
        full_name: details.fullName || user.user_metadata?.full_name,
        avatar_url: details.avatarUrl || null,
        updated_at: new Date().toISOString()
      }, { onConflict: 'id' });

    if (profileError) throw profileError;

    const coords = {
      latitude: parseFloat(details.latitude) || 0,
      longitude: parseFloat(details.longitude) || 0
    };

    // 2. Insert role-specific data
    if (role === 'vendor') {
      const { error } = await supabase.from('vendors').upsert({
        id: user.id,
        business_name: details.businessName,
        owner_name: details.ownerName || user.user_metadata?.full_name,
        gstin: details.gstin,
        shop_address: details.address,
        avatar_url: details.avatarUrl || null,
        ...coords,
        is_active: true
      });
      if (error) throw error;
    } else if (role === 'dealer') {
      const { error } = await supabase.from('dealers').upsert({
        id: user.id,
        business_name: details.businessName,
        owner_name: details.ownerName || user.user_metadata?.full_name,
        gstin: details.gstin,
        shop_address: details.address,
        avatar_url: details.avatarUrl || null,
        ...coords,
        network_size: 0,
        status: 'pending' // Initial status for new dealers
      });
      if (error) throw error;
    } else if (role === 'customer') {
      const { error } = await supabase.from('customers').upsert({
        id: user.id,
        full_name: details.fullName || user.user_metadata?.full_name,
        avatar_url: details.avatarUrl || null,
        phone_number: details.phoneNumber,
        address_line: details.address,
        city: details.city,
        state: details.state,
        ...coords
      });
      if (error) throw error;
    }

    return { success: true };
  } catch (err: any) {
    console.error("Onboarding Save Error:", err.message);
    return { error: err.message || "Failed to save profile details." };
  }
}
export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function checkApprovalStatusAction(): Promise<{ isApproved: boolean }> {
  try {
    const cookieClient = await createClient();
    const { data: { user } } = await cookieClient.auth.getUser();
    if (!user) return { isApproved: false };

    const adminClient = getSupabaseAdmin();
    const { data: profile } = await adminClient
      .from('profiles')
      .select('is_approved')
      .eq('id', user.id)
      .single();

    return { isApproved: !!profile?.is_approved };
  } catch (error) {
    console.error("Check status error:", error);
    return { isApproved: false };
  }
}
export async function getVendorProfile(): Promise<{ profile: any; vendor: any } | null> {
  try {
    const cookieClient = await createClient();
    const { data: { user } } = await cookieClient.auth.getUser();
    if (!user) return null;

    const adminClient = getSupabaseAdmin();
    const { data: profile } = await adminClient
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    const { data: vendor } = await adminClient
      .from('vendors')
      .select('*')
      .eq('id', user.id)
      .single();

    return { profile, vendor };
  } catch (error) {
    console.error("Fetch vendor profile error:", error);
    return null;
  }
}

export async function getCustomerProfile(): Promise<{ profile: any; customer: any } | null> {
  try {
    const cookieClient = await createClient();
    const { data: { user } } = await cookieClient.auth.getUser();
    if (!user) return null;

    const adminClient = getSupabaseAdmin();
    const { data: profile } = await adminClient
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    const { data: customer } = await adminClient
      .from('customers')
      .select('*')
      .eq('id', user.id)
      .single();

    return { profile, customer };
  } catch (error) {
    console.error("Fetch customer profile error:", error);
    return null;
  }
}
