import { createClient } from "@supabase/supabase-js";
import { Product } from "./data";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

// Helper to fetch products from Supabase
export async function fetchSupabaseProducts(): Promise<Product[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("id");
      
    if (error) throw error;
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (data || []).map((p: any) => {
      const rawSpecs = typeof p.specs === "string" ? JSON.parse(p.specs) : p.specs;
      const cleanSpecs = { ...rawSpecs };
      const subcat = cleanSpecs.__subcategory;
      const brand = cleanSpecs.__brand;
      const galleryImages = cleanSpecs.__images || p.images || (p.image ? [p.image] : []);
      const origPrice = p.original_price ?? p.originalPrice ?? (cleanSpecs.__original_price ? Number(cleanSpecs.__original_price) : undefined);
      const discountText = p.discount ?? cleanSpecs.__discount ?? undefined;
      const discountExpiresAtText = cleanSpecs.__discount_expires_at ?? undefined;
      const rawSortOrder = p.sort_order ?? p.sortOrder ?? cleanSpecs.__sort_order;
      const sortOrderNum = rawSortOrder !== undefined && rawSortOrder !== null && rawSortOrder !== "" ? Number(rawSortOrder) : undefined;
      let colorsList: string[] | undefined = undefined;
      if (Array.isArray(p.colors) && p.colors.length > 0) {
        colorsList = p.colors;
      } else if (Array.isArray(cleanSpecs.__colors) && cleanSpecs.__colors.length > 0) {
        colorsList = cleanSpecs.__colors;
      } else if (typeof cleanSpecs.__colors === "string" && cleanSpecs.__colors.trim()) {
        colorsList = cleanSpecs.__colors.split(",").map((c: string) => c.trim()).filter(Boolean);
      }

      delete cleanSpecs.__subcategory;
      delete cleanSpecs.__brand;
      delete cleanSpecs.__images;
      delete cleanSpecs.__original_price;
      delete cleanSpecs.__discount;
      delete cleanSpecs.__discount_expires_at;
      delete cleanSpecs.__sort_order;
      delete cleanSpecs.__colors;
      const customerReviews = cleanSpecs.__customer_reviews;
      delete cleanSpecs.__customer_reviews;
      
      return {
        id: p.id,
        name: p.name,
        category: p.category,
        subcategory: subcat || undefined,
        brand: brand || undefined,
        price: Number(p.price),
        originalPrice: origPrice && Number(origPrice) > 0 ? Number(origPrice) : undefined,
        discount: discountText || undefined,
        rating: Number(p.rating),
        reviews: Number(p.reviews),
        image: p.image,
        images: Array.isArray(galleryImages) && galleryImages.length > 0 ? galleryImages : (p.image ? [p.image] : []),
        description: p.description,
        specs: cleanSpecs,
        featured: p.featured,
        tag: p.tag || undefined,
        sortOrder: sortOrderNum,
        colors: colorsList,
        discountExpiresAt: discountExpiresAtText,
        customerReviews: Array.isArray(customerReviews) ? customerReviews : undefined
      };
    });
  } catch (err) {
    console.error("Error fetching from Supabase:", err);
    return null;
  }
}

export interface SupabaseMutationResult {
  success: boolean;
  error?: string;
}

// Helpers for CRUD in Supabase
export async function upsertSupabaseProduct(product: Product): Promise<SupabaseMutationResult> {
  if (!supabase) return { success: false, error: "Supabase client is not configured." };
  try {
    const cleanPrice = Number.isFinite(Number(product.price)) ? Math.round(Number(product.price)) : 0;
    const cleanRating = Number.isFinite(Number(product.rating)) ? Number(product.rating) : 5;
    const cleanReviews = Number.isFinite(Number(product.reviews)) ? Math.round(Number(product.reviews)) : 0;

    const payload = {
      id: product.id,
      name: product.name,
      category: product.category,
      price: cleanPrice,
      rating: cleanRating,
      reviews: cleanReviews,
      image: product.image,
      description: product.description,
      specs: { 
        ...product.specs, 
        __brand: product.brand, 
        __subcategory: product.subcategory,
        __images: product.images && product.images.length > 0 ? product.images : [product.image],
        __original_price: product.originalPrice ? product.originalPrice : undefined,
        __discount: product.discount ? product.discount : undefined,
        __discount_expires_at: product.discountExpiresAt ? product.discountExpiresAt : undefined,
        __sort_order: product.sortOrder,
        __colors: product.colors,
        __customer_reviews: product.customerReviews && product.customerReviews.length > 0 ? product.customerReviews : undefined
      },
      featured: product.featured,
      tag: product.tag || null
    };

    const { error } = await supabase
      .from("products")
      .upsert(payload, { onConflict: "id" });
      
    if (error) {
      console.error("Supabase upsert error for product", product.id, {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      });
      return { success: false, error: error.message || "Database upsert rejected." };
    }
    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected error upserting to Supabase.";
    console.error("Unexpected error upserting to Supabase:", err);
    return { success: false, error: message };
  }
}

export async function upsertMultipleSupabaseProducts(products: Product[]): Promise<SupabaseMutationResult> {
  if (!supabase) return { success: false, error: "Supabase client is not configured." };
  if (products.length === 0) return { success: true };
  try {
    // Upsert in small batches of 2 to avoid browser connection exhaustion and Postgres statement timeouts on large base64 payloads
    const BATCH_SIZE = 2;
    for (let i = 0; i < products.length; i += BATCH_SIZE) {
      const batch = products.slice(i, i + BATCH_SIZE);
      const results = await Promise.all(
        batch.map(product => upsertSupabaseProduct(product))
      );
      const failed = results.find(r => !r.success);
      if (failed) {
        return { success: false, error: failed.error || "Failed to sync one or more products to Supabase." };
      }
    }
    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected error in bulk upsert.";
    console.error("Unexpected error in bulk upsert:", err);
    return { success: false, error: message };
  }
}

export async function deleteSupabaseProduct(id: string): Promise<SupabaseMutationResult> {
  if (!supabase) return { success: false, error: "Supabase client is not configured." };
  try {
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);
      
    if (error) {
      console.error("Supabase delete error:", {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      });
      return { success: false, error: error.message || "Database delete rejected." };
    }
    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected error deleting from Supabase.";
    console.error("Unexpected error deleting from Supabase:", err);
    return { success: false, error: message };
  }
}

// --- Orders & Users Management ---

export interface Profile {
  id: string;
  email: string;
  phone?: string;
  full_name?: string;
  created_at: string;
}

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface OrderItem {
  product_id: string;
  quantity: number;
  price: number;
  name: string;
  color?: string;
  image?: string;
  category?: string;
}

export interface ShippingDetails {
  recipient_name: string;
  phone: string;
  alt_phone?: string;
  email?: string;
  street_address: string;
  apartment_suite?: string;
  landmark?: string;
  city: string;
  province: string;
  postal_code?: string;
  order_notes?: string;
}

export interface Order {
  id: string;
  user_id: string;
  customer_name?: string;
  items: OrderItem[];
  total_amount: number;
  discount_amount?: number;
  delivery_fee?: number;
  payment_method?: 'cod' | 'bank_transfer' | 'whatsapp';
  status: OrderStatus;
  shipping_address: string;
  shipping_details?: ShippingDetails;
  phone: string;
  email?: string;
  created_at: string;
}

export async function fetchSupabaseProfiles(): Promise<Profile[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (error) {
      console.warn("Could not fetch profiles. User may need to run SUPABASE_SETUP SQL.");
      return [];
    }
    return data || [];
  } catch {
    return [];
  }
}

export async function fetchSupabaseOrders(): Promise<Order[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (error) {
      console.warn("Could not fetch orders. User may need to run SUPABASE_SETUP SQL.");
      return [];
    }
    return (data || []).map((o: any) => {
      // Parse items if stringified
      let parsedItems: OrderItem[] = [];
      if (Array.isArray(o.items)) {
        parsedItems = o.items;
      } else if (typeof o.items === 'string') {
        try { parsedItems = JSON.parse(o.items); } catch { parsedItems = []; }
      }
      return {
        ...o,
        items: parsedItems,
        customer_name: o.customer_name || o.shipping_details?.recipient_name,
      };
    });
  } catch {
    return [];
  }
}

export async function insertSupabaseProfile(profile: Profile): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('profiles').upsert(profile);
    if (error) {
      console.warn("Could not insert profile into Supabase:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("Unexpected error inserting profile into Supabase:", err);
    return false;
  }
}

export async function insertSupabaseOrder(order: Order): Promise<boolean> {
  if (!supabase) return false;
  try {
    // 1. Try insert with all fields
    const { error } = await supabase.from('orders').insert({
      id: order.id,
      user_id: order.user_id,
      customer_name: order.customer_name,
      items: order.items,
      total_amount: order.total_amount,
      discount_amount: order.discount_amount,
      delivery_fee: order.delivery_fee,
      payment_method: order.payment_method,
      status: order.status,
      shipping_address: order.shipping_address,
      shipping_details: order.shipping_details,
      phone: order.phone,
      email: order.email,
      created_at: order.created_at
    });

    if (error) {
      console.warn("Could not insert order into Supabase:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("Unexpected error inserting order into Supabase:", err);
    return false;
  }
}

export async function updateSupabaseOrderStatus(orderId: string, status: OrderStatus): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
    if (error) throw error;
    return true;
  } catch (err) {
    console.error("Error updating order status:", err);
    return false;
  }
}
