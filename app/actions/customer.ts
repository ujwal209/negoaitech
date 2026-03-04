"use server";

import { getSupabaseAdmin } from "@/lib/supabase";
import { createClient } from "@/lib/supabase/server";

export async function getCustomerDashboardStats() {
  const cookieClient = await createClient();
  const { data: { user } } = await cookieClient.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = getSupabaseAdmin();
  try {
    // 1. Active Orders Count
    const { count: activeOrders } = await supabase
      .from('customer_orders')
      .select('*', { count: 'exact', head: true })
      .eq('customer_id', user.id)
      .not('status', 'eq', 'delivered')
      .not('status', 'eq', 'cancelled');

    // 2. Negotiations Count
    const { count: activeNegos } = await supabase
      .from('negotiations')
      .select('*', { count: 'exact', head: true })
      .eq('customer_id', user.id)
      .eq('status', 'active');

    // 3. Wishlist Count
    const { count: wishlistCount } = await supabase
      .from('wishlist')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    // 4. Total Savings
    // Mocking real calc: sum(initial_price - proposed_price) where status is accepted/completed
    const { data: savingsData } = await supabase
      .from('negotiations')
      .select('initial_price, proposed_price')
      .eq('customer_id', user.id)
      .in('status', ['accepted', 'completed']);

    const totalSavings = savingsData?.reduce((acc, curr) => 
      acc + (Number(curr.initial_price) - Number(curr.proposed_price)), 0) || 0;

    return {
      activeOrders: activeOrders || 0,
      activeNegos: activeNegos || 0,
      wishlistCount: wishlistCount || 0,
      totalSavings: totalSavings
    };
  } catch (error: any) {
    console.error("Dashboard Stats Error:", error.message);
    return { error: error.message };
  }
}

export async function getRecentCustomerOrders() {
  const cookieClient = await createClient();
  const { data: { user } } = await cookieClient.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = getSupabaseAdmin();
  try {
    const { data, error } = await supabase
      .from('customer_orders')
      .select(`
        *,
        vendor:vendors (business_name),
        items:customer_order_items (id)
      `)
      .eq('customer_id', user.id)
      .order('created_at', { ascending: false })
      .limit(5);

    if (error) throw error;
    return { data };
  } catch (error: any) {
    console.error("Recent Orders Error:", error.message);
    return { error: error.message };
  }
}

export async function getCustomerNegotiations() {
  const cookieClient = await createClient();
  const { data: { user } } = await cookieClient.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = getSupabaseAdmin();
  try {
    const { data, error } = await supabase
      .from('negotiations')
      .select(`
        *,
        vendor:vendors (business_name),
        product:products (name, category, image_url)
      `)
      .eq('customer_id', user.id)
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return { data };
  } catch (error: any) {
    console.error("Negotiations Error:", error.message);
    return { error: error.message };
  }
}

export async function getMarketplaceProducts() {
  const supabase = getSupabaseAdmin();
  try {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        vendor:vendors (business_name)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data };
  } catch (error: any) {
    console.error("Marketplace Error:", error.message);
    return { error: error.message };
  }
}

export async function getWishlistProducts() {
  const cookieClient = await createClient();
  const { data: { user } } = await cookieClient.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = getSupabaseAdmin();
  try {
    const { data, error } = await supabase
      .from('wishlist')
      .select(`
        product:products (*, vendor:vendors (business_name))
      `)
      .eq('user_id', user.id);

    if (error) throw error;
    return { data: data?.map(item => item.product) || [] };
  } catch (error: any) {
    console.error("Wishlist Error:", error.message);
    return { error: error.message };
  }
}

export async function toggleWishlist(productId: string) {
  const cookieClient = await createClient();
  const { data: { user } } = await cookieClient.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = getSupabaseAdmin();
  try {
    // Check if exists
    const { data: existing } = await supabase
      .from('wishlist')
      .select('*')
      .eq('user_id', user.id)
      .eq('product_id', productId)
      .maybeSingle();

    if (existing) {
      await supabase.from('wishlist').delete().eq('user_id', user.id).eq('product_id', productId);
      return { success: true, action: 'removed' };
    } else {
      await supabase.from('wishlist').insert({ user_id: user.id, product_id: productId });
      return { success: true, action: 'added' };
    }
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function getAllCustomerOrders() {
  const cookieClient = await createClient();
  const { data: { user } } = await cookieClient.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = getSupabaseAdmin();
  try {
    const { data, error } = await supabase
      .from('customer_orders')
      .select(`
        *,
        vendor:vendors (business_name),
        items:customer_order_items (
          *,
          product:products (name, image_url)
        )
      `)
      .eq('customer_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data };
  } catch (error: any) {
    console.error("All Orders Error:", error.message);
    return { error: error.message };
  }
}

export async function getCartItems() {
  const cookieClient = await createClient();
  const { data: { user } } = await cookieClient.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = getSupabaseAdmin();
  try {
    const { data, error } = await supabase
      .from('cart_items')
      .select(`
        *,
        product:products (*, vendor:vendors (business_name))
      `)
      .eq('user_id', user.id);

    if (error) throw error;
    return { data: data || [] };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function addToCart(productId: string, quantity: number = 1) {
  const cookieClient = await createClient();
  const { data: { user } } = await cookieClient.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = getSupabaseAdmin();
  try {
    // Upsert logic for cart
    const { data: existing } = await supabase
      .from('cart_items')
      .select('id, quantity')
      .eq('user_id', user.id)
      .eq('product_id', productId)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from('cart_items')
        .update({ quantity: existing.quantity + quantity, updated_at: new Date() })
        .eq('id', existing.id);
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from('cart_items')
        .insert({ user_id: user.id, product_id: productId, quantity });
      if (error) throw error;
    }
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function updateCartQuantity(cartItemId: string, quantity: number) {
  const supabase = getSupabaseAdmin();
  try {
    if (quantity <= 0) {
      await supabase.from('cart_items').delete().eq('id', cartItemId);
      return { success: true, removed: true };
    }
    const { error } = await supabase
      .from('cart_items')
      .update({ quantity, updated_at: new Date() })
      .eq('id', cartItemId);
    if (error) throw error;
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function removeFromCart(cartItemId: string) {
  const supabase = getSupabaseAdmin();
  try {
    const { error } = await supabase.from('cart_items').delete().eq('id', cartItemId);
    if (error) throw error;
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function processCheckout() {
  const cookieClient = await createClient();
  const { data: { user } } = await cookieClient.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = getSupabaseAdmin();
  try {
    // 1. Get cart items + product data
    const { data: cartItems, error: cartError } = await supabase
      .from('cart_items')
      .select('*, product:products(*)')
      .eq('user_id', user.id);

    if (cartError || !cartItems?.length) throw new Error("Cart is empty");

    // 2. Calculate totals and group by vendor (Amazon handles multi-vendor checkouts)
    // For simplicity, we create one order per vendor or a single consolidated order
    // Let's do a single consolidated order for simplicity, using the first vendor found
    const vendorId = cartItems[0].product.vendor_id;
    const totalAmount = cartItems.reduce((acc, curr) => acc + (Number(curr.product.base_price) * curr.quantity), 0);

    // 3. Create Order
    const { data: order, error: orderError } = await supabase
      .from('customer_orders')
      .insert({
        customer_id: user.id,
        vendor_id: vendorId,
        status: 'pending',
        total_amount: totalAmount
      })
      .select()
      .single();

    if (orderError) throw orderError;

    // 4. Create Order Items
    const orderItems = cartItems.map(item => ({
      order_id: order.id,
      product_id: item.product_id,
      quantity: item.quantity,
      unit_price: item.product.base_price
    }));

    const { error: itemsError } = await supabase.from('customer_order_items').insert(orderItems);
    if (itemsError) throw itemsError;

    // 5. Clear Cart
    await supabase.from('cart_items').delete().eq('user_id', user.id);

    return { success: true, orderId: order.id };
  } catch (error: any) {
    console.error("Checkout Error:", error.message);
    return { error: error.message };
  }
}
