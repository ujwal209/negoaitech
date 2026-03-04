"use server";

import { getSupabaseAdmin } from "@/lib/supabase";
import { createClient } from "@/lib/supabase/server";

export async function saveExtractionAction(extractionData: any, imageUrl: string) {
  const cookieClient = await createClient();
  const { data: { user } } = await cookieClient.auth.getUser();
  if (!user) return { error: "Authentication session not found." };

  const supabase = getSupabaseAdmin();
  try {
    const { data, error } = await supabase
      .from('bill_extractions')
      .insert({
        vendor_id: user.id,
        image_url: imageUrl,
        extracted_json: extractionData,
        status: 'extracted',
        total_amount: extractionData.total_amount || 0,
        confidence_score: 0.95 // Initial heuristic
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, extractionId: data.id };
  } catch (err: any) {
    console.error("Save Extraction Error:", err.message);
    return { error: err.message || "Failed to save extraction record." };
  }
}

export async function confirmAndAddToInventoryAction(extractionId: string, items: any[]) {
  const cookieClient = await createClient();
  const { data: { user } } = await cookieClient.auth.getUser();
  if (!user) return { error: "Authentication session not found." };

  const supabase = getSupabaseAdmin();
  try {
    // 1. Mark extraction as completed
    await supabase
      .from('bill_extractions')
      .update({ status: 'completed' })
      .eq('id', extractionId);

    // 2. Map and upsert to inventory
    // In our simplified logic, we'll try to match products by name or SKU if we have it
    // For now, we'll insert new items or update count
    for (const item of items) {
       // Search for product with this name first
       const { data: product } = await supabase
         .from('products')
         .select('id')
         .eq('vendor_id', user.id)
         .ilike('name', item.name)
         .maybeSingle();

       let productId = product?.id;

       // If product doesn't exist, create it (base logic)
       if (!productId) {
         const { data: newProd, error: prodErr } = await supabase
           .from('products')
           .insert({
             vendor_id: user.id,
             name: item.name,
             base_price: item.price || 0,
             category: 'General'
           })
           .select()
           .single();
         if (prodErr) throw prodErr;
         productId = newProd.id;
       }

       // Check if entry already exists in inventory
       const { data: existingInv } = await supabase
         .from('inventory')
         .select('id, quantity_available')
         .eq('vendor_id', user.id)
         .eq('product_id', productId)
         .maybeSingle();

       if (existingInv) {
         const { error: invErr } = await supabase
           .from('inventory')
           .update({
             quantity_available: (existingInv.quantity_available || 0) + (item.qty || 1),
             cost_price: item.price || 0,
             status: 'in_stock',
             last_restocked_at: new Date().toISOString()
           })
           .eq('id', existingInv.id);
         if (invErr) throw invErr;
       } else {
         const { error: invErr } = await supabase
           .from('inventory')
           .insert({
             vendor_id: user.id,
             product_id: productId,
             quantity_available: item.qty || 1,
             cost_price: item.price || 0,
             status: 'in_stock',
             last_restocked_at: new Date().toISOString()
           });
         if (invErr) throw invErr;
       }
    }

    return { success: true };
  } catch (err: any) {
    console.error("Inventory Sync Error:", err.message);
    return { error: err.message || "Failed to update inventory." };
  }
}

export async function getExtractedBills(): Promise<{ data: any[] | null; error: string | null }> {
  try {
    const cookieClient = await createClient();
    const { data: { user } } = await cookieClient.auth.getUser();
    if (!user) return { data: null, error: "Authentication session not found." };
    
    const adminClient = getSupabaseAdmin();
    const { data, error } = await adminClient
      .from('bill_extractions')
      .select('*')
      .eq('vendor_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (err: any) {
    console.error("Fetch Bills Error:", err.message);
    return { data: null, error: err.message || "Failed to fetch bill history." };
  }
}

export async function getExtractionById(id: string): Promise<{ data: any | null; error: string | null }> {
  try {
    const cookieClient = await createClient();
    const { data: { user } } = await cookieClient.auth.getUser();
    if (!user) return { data: null, error: "Authentication session not found." };
    
    const adminClient = getSupabaseAdmin();
    const { data, error } = await adminClient
      .from('bill_extractions')
      .select('*')
      .eq('id', id)
      .eq('vendor_id', user.id)
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (err: any) {
    console.error("Fetch Extraction Error:", err.message);
    return { data: null, error: err.message || "Failed to fetch extraction details." };
  }
}

export async function getInventoryAction(): Promise<{ data: any[] | null; error: string | null }> {
  try {
    const cookieClient = await createClient();
    const { data: { user } } = await cookieClient.auth.getUser();
    if (!user) return { data: null, error: "Authentication session not found." };
    
    const adminClient = getSupabaseAdmin();
    const { data, error } = await adminClient
      .from('inventory')
      .select(`
        *,
        product:products (*)
      `)
      .eq('vendor_id', user.id)
      .order('last_restocked_at', { ascending: false });

    if (error) throw error;
    return { data, error: null };
  } catch (err: any) {
    console.error("Fetch Inventory Error:", err.message);
    return { data: null, error: err.message || "Failed to fetch inventory." };
  }
}

export async function updateInventoryStockAction(inventoryId: string, quantity: number, price: number): Promise<{ success: boolean; error: string | null }> {
  try {
    const cookieClient = await createClient();
    const { data: { user } } = await cookieClient.auth.getUser();
    if (!user) return { success: false, error: "Authentication session not found." };
    
    const adminClient = getSupabaseAdmin();
    const { error } = await adminClient
      .from('inventory')
      .update({
        quantity_available: quantity,
        cost_price: price,
        status: quantity > 0 ? 'in_stock' : 'out_of_stock',
        last_restocked_at: new Date().toISOString()
      })
      .eq('id', inventoryId)
      .eq('vendor_id', user.id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (err: any) {
    console.error("Update Stock Error:", err.message);
    return { success: false, error: err.message || "Failed to update stock levels." };
  }
}

export async function deleteInventoryItemAction(inventoryId: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const cookieClient = await createClient();
    const { data: { user } } = await cookieClient.auth.getUser();
    if (!user) return { success: false, error: "Authentication session not found." };
    
    const adminClient = getSupabaseAdmin();
    const { error } = await adminClient
      .from('inventory')
      .delete()
      .eq('id', inventoryId)
      .eq('vendor_id', user.id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (err: any) {
    console.error("Delete Stock Error:", err.message);
    return { success: false, error: err.message || "Failed to delete inventory item." };
  }
}

export async function deleteExtractionAction(extractionId: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const cookieClient = await createClient();
    const { data: { user } } = await cookieClient.auth.getUser();
    if (!user) return { success: false, error: "Authentication session not found." };
    
    const adminClient = getSupabaseAdmin();
    const { error } = await adminClient
      .from('bill_extractions')
      .delete()
      .eq('id', extractionId)
      .eq('vendor_id', user.id);

    if (error) throw error;
    return { success: true, error: null };
  } catch (err: any) {
    console.error("Delete Extraction Error:", err.message);
    return { success: false, error: err.message || "Failed to delete extraction history." };
  }
}

export async function getInventoryItemByIdAction(id: string): Promise<{ data: any | null; error: string | null }> {
  try {
    const cookieClient = await createClient();
    const { data: { user } } = await cookieClient.auth.getUser();
    if (!user) return { data: null, error: "Authentication session not found." };
    
    const adminClient = getSupabaseAdmin();
    const { data, error } = await adminClient
      .from('inventory')
      .select(`
        *,
        product:products (*)
      `)
      .eq('id', id)
      .eq('vendor_id', user.id)
      .single();

    if (error) throw error;
    return { data, error: null };
  } catch (err: any) {
    console.error("Fetch Item Error:", err.message);
    return { data: null, error: err.message || "Failed to fetch item details." };
  }
}

interface UpdateInventoryParams {
  name: string;
  avatar_url?: string;
  quantity: number;
  cost_price: number;
  reorder_level: number;
  unit: string;
}

export async function updateInventoryItemAction(inventoryId: string, params: UpdateInventoryParams): Promise<{ success: boolean; error: string | null }> {
  try {
    const cookieClient = await createClient();
    const { data: { user } } = await cookieClient.auth.getUser();
    if (!user) return { success: false, error: "Authentication session not found." };
    
    const adminClient = getSupabaseAdmin();
    
    // 1. Get inventory to find product_id
    const { data: inv, error: invFetchErr } = await adminClient
      .from('inventory')
      .select('product_id')
      .eq('id', inventoryId)
      .eq('vendor_id', user.id)
      .single();
    
    if (invFetchErr || !inv) throw new Error("Inventory record not found.");

    // 2. Update product
    const { error: prodErr } = await adminClient
      .from('products')
      .update({
        name: params.name,
        image_url: params.avatar_url, // Sync main product image
        avatar_url: params.avatar_url, // Sync secondary avatar field
        base_price: params.cost_price 
      })
      .eq('id', inv.product_id)
      .eq('vendor_id', user.id);
    
    if (prodErr) throw prodErr;

    // 3. Update inventory
    const { error: invErr } = await adminClient
      .from('inventory')
      .update({
        quantity_available: params.quantity,
        cost_price: params.cost_price,
        reorder_level: params.reorder_level,
        unit: params.unit,
        status: params.quantity > 10 ? 'in_stock' : params.quantity > 0 ? 'low_stock' : 'out_of_stock',
        last_restocked_at: new Date().toISOString()
      })
      .eq('id', inventoryId)
      .eq('vendor_id', user.id);

    if (invErr) throw invErr;

    return { success: true, error: null };
  } catch (err: any) {
    console.error("Update Inventory Error:", err.message);
    return { success: false, error: err.message || "Failed to update item." };
  }
}

export async function getVendorOrders() {
  const cookieClient = await createClient();
  const { data: { user } } = await cookieClient.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = getSupabaseAdmin();
  try {
    const { data, error } = await supabase
      .from('customer_orders')
      .select(`
        *,
        customer:customers!customer_orders_customer_id_fkey (
          profiles (full_name, email)
        ),
        items:customer_order_items (
          *,
          product:products (name, image_url)
        )
      `)
      .eq('vendor_id', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return { data: data || [] };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function updateOrderStatusAction(orderId, status) {
  const cookieClient = await createClient();
  const { data: { user } } = await cookieClient.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = getSupabaseAdmin();
  try {
    // 1. Update order status
    const { error: updateErr } = await supabase
      .from('customer_orders')
      .update({ status })
      .eq('id', orderId)
      .eq('vendor_id', user.id);

    if (updateErr) throw updateErr;

    // 2. If delivered, decrement inventory
    if (status === 'delivered') {
      const { data: items } = await supabase
        .from('customer_order_items')
        .select('product_id, quantity')
        .eq('order_id', orderId);

      if (items) {
        for (const item of items) {
          const { data: currentInv } = await supabase
            .from('inventory')
            .select('id, quantity_available')
            .eq('vendor_id', user.id)
            .eq('product_id', item.product_id)
            .maybeSingle();

          if (currentInv) {
            const newQty = Math.max(0, (currentInv.quantity_available || 0) - (item.quantity || 0));
            await supabase
              .from('inventory')
              .update({ 
                quantity_available: newQty,
                status: newQty > 0 ? 'in_stock' : 'out_of_stock'
              })
              .eq('id', currentInv.id);
          }
        }
      }
    }

    return { success: true };
  } catch (error: any) {
    console.error("Update Status Error:", error.message);
    return { error: error.message };
  }
}

export async function getVendorSalesStats() {
  const cookieClient = await createClient();
  const { data: { user } } = await cookieClient.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = getSupabaseAdmin();
  try {
    // Get all completed/delivered orders to calculate real sales
    const { data: orders, error } = await supabase
      .from('customer_orders')
      .select('id, total_amount, created_at, status')
      .eq('vendor_id', user.id);

    if (error) throw error;

    const totalSales = orders?.reduce((acc, curr) => acc + Number(curr.total_amount), 0) || 0;
    const transactions = orders?.length || 0;
    const pendingOrders = orders?.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length || 0;
    
    // Mock growth rates for UI flair, but real totals
    return {
      data: {
        totalSales: `₹ ${totalSales.toLocaleString()}`,
        transactions: transactions.toString(),
        activeOrders: pendingOrders.toString(),
        newCustomers: "12", // Mock for now as we don't track 'join date' per vendor
        rawTotalSales: totalSales,
        orders: orders || []
      }
    };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function rejectOrderAction(orderId) {
  const cookieClient = await createClient();
  const { data: { user } } = await cookieClient.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const supabase = getSupabaseAdmin();
  try {
    const { error } = await supabase
      .from('customer_orders')
      .update({ status: 'rejected', updated_at: new Date() })
      .eq('id', orderId)
      .eq('vendor_id', user.id);

    if (error) throw error;
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

