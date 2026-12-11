"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { Product } from "../data";
import { setIndexedDBCache, getIndexedDBCache } from "../utils/indexedDB";
import { 
  supabase, 
  fetchSupabaseProducts, 
  upsertMultipleSupabaseProducts, 
  deleteSupabaseProduct 
} from "../supabase";

export function getProductGroupKey(product: { category: string; subcategory?: string }): string {
  if (product.category === "hand-watches") {
    return product.subcategory === "womens" ? "hand-watches:womens" : "hand-watches:mens";
  }
  return product.category;
}

export function getGroupSortedProducts(allProducts: Product[], groupKey: string): Product[] {
  const group = allProducts.filter(p => getProductGroupKey(p) === groupKey);
  return [...group].sort((a, b) => {
    const aOrder = a.sortOrder !== undefined && a.sortOrder > 0 ? a.sortOrder : 999999;
    const bOrder = b.sortOrder !== undefined && b.sortOrder > 0 ? b.sortOrder : 999999;
    if (aOrder !== bOrder) return aOrder - bOrder;
    return allProducts.indexOf(a) - allProducts.indexOf(b);
  });
}

interface ProductsContextType {
  products: Product[];
  addProduct: (product: Product) => Promise<void>;
  updateProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  isLoading: boolean;
  isSupabaseConnected: boolean;
  refreshProducts: () => Promise<void>;
}

const ProductsContext = createContext<ProductsContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = "swc_products_catalog_cache_v3";

function saveToLocalStorage(data: Product[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Catalog exceeds ~5MB localStorage quota; clear any stale snapshot so IndexedDB + Supabase remain authoritative
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch {}
  }
}

function loadFromLocalStorage(): Product[] | null {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return null;
}

const initialCachedProducts: Product[] = [];

export function ProductsProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialCachedProducts);
  const [isLoading, setIsLoading] = useState(true);
  const isSupabaseConnected = !!supabase;
  const mutationVersionRef = useRef(0);

  const persistCache = useCallback(async (data: Product[]) => {
    saveToLocalStorage(data);
    try {
      await setIndexedDBCache("swc_products_catalog_cache_v3", data);
    } catch {}
  }, []);

  // 1. Instant 0ms hydration from localStorage on client mount (when catalog fits)
  useEffect(() => {
    const local = loadFromLocalStorage();
    if (local) {
      setProducts(local);
      setIsLoading(false);
    }
  }, []);

  const refreshProducts = useCallback(async () => {
    if (isSupabaseConnected) {
      const dbProducts = await fetchSupabaseProducts();
      if (dbProducts !== null) {
        setProducts(dbProducts);
        await persistCache(dbProducts);
        return;
      }
    }
  }, [isSupabaseConnected, persistCache]);

  // Load products on mount with async IndexedDB caching + authoritative Supabase fetch
  useEffect(() => {
    let isMounted = true;
    const startVersion = mutationVersionRef.current;

    // Safety fallback timeout in case network hangs completely
    const timeoutId = setTimeout(() => {
      if (isMounted) setIsLoading(false);
    }, 20000);

    async function load() {
      // Fast Cache Hydration from IndexedDB
      let hasCache = false;
      try {
        const cached = await getIndexedDBCache("swc_products_catalog_cache_v3");
        if (cached && Array.isArray(cached) && cached.length > 0) {
          if (isMounted && mutationVersionRef.current === startVersion) {
            setProducts(cached);
            setIsLoading(false);
            hasCache = true;
            saveToLocalStorage(cached);
          }
        }
      } catch (err) {
        console.warn("Failed to read cache", err);
      }

      // Fetch fresh authoritative data from Supabase
      if (isSupabaseConnected) {
        try {
          const dbProducts = await fetchSupabaseProducts();
          if (dbProducts !== null && isMounted && mutationVersionRef.current === startVersion) {
            setProducts(dbProducts);
            setIsLoading(false);
            await persistCache(dbProducts);
            return;
          }
        } catch (err) {
          console.warn("Could not fetch products from Supabase:", err);
        }
      }

      if (isMounted && !hasCache) {
        setIsLoading(false);
      }
    }

    load();

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [isSupabaseConnected, persistCache]);

  const addProduct = async (newProduct: Product) => {
    mutationVersionRef.current += 1;
    const prevOrderById = new Map(products.map(p => [p.id, p.sortOrder]));

    const targetGroupKey = getProductGroupKey(newProduct);
    const existingInGroup = getGroupSortedProducts(products, targetGroupKey);
    const maxPos = existingInGroup.length + 1;
    
    // Determine target rank (clamped 1..maxPos)
    const targetPos = (newProduct.sortOrder && newProduct.sortOrder >= 1)
      ? Math.min(Math.max(1, newProduct.sortOrder), maxPos)
      : maxPos;

    // Insert at desired position (targetPos - 1 index)
    const newGroupList = [...existingInGroup];
    newGroupList.splice(targetPos - 1, 0, newProduct);

    // Re-index consecutive positions 1..N
    const updatedGroup = newGroupList.map((item, idx) => ({
      ...item,
      sortOrder: idx + 1
    }));

    // Other products outside this group remain untouched
    const otherProducts = products.filter(p => getProductGroupKey(p) !== targetGroupKey);
    const nextAllProducts = [...otherProducts, ...updatedGroup];

    // Only sync the new product plus items whose sortOrder actually changed
    const productsToSync = updatedGroup.filter(
      item => item.id === newProduct.id || prevOrderById.get(item.id) !== item.sortOrder
    );

    if (isSupabaseConnected) {
      const result = await upsertMultipleSupabaseProducts(productsToSync);
      if (!result.success) {
        throw new Error(result.error || "Failed to save product to Supabase database. Please try again.");
      }
    }

    setProducts(nextAllProducts);
    await persistCache(nextAllProducts);
  };

  const updateProduct = async (updatedProduct: Product) => {
    mutationVersionRef.current += 1;
    const prevOrderById = new Map(products.map(p => [p.id, p.sortOrder]));

    const oldProduct = products.find(p => p.id === updatedProduct.id);
    const oldGroupKey = oldProduct ? getProductGroupKey(oldProduct) : getProductGroupKey(updatedProduct);
    const newGroupKey = getProductGroupKey(updatedProduct);

    let allAffectedProductsToSave: Product[] = [];
    let nextAllProducts: Product[] = [];

    if (oldGroupKey === newGroupKey) {
      // In same group
      const existingInGroup = getGroupSortedProducts(products, oldGroupKey).filter(p => p.id !== updatedProduct.id);
      const maxPos = existingInGroup.length + 1;
      const targetPos = (updatedProduct.sortOrder && updatedProduct.sortOrder >= 1)
        ? Math.min(Math.max(1, updatedProduct.sortOrder), maxPos)
        : (oldProduct?.sortOrder && oldProduct.sortOrder <= maxPos ? oldProduct.sortOrder : maxPos);

      const newGroupList = [...existingInGroup];
      newGroupList.splice(targetPos - 1, 0, updatedProduct);

      const updatedGroup = newGroupList.map((item, idx) => ({
        ...item,
        sortOrder: idx + 1
      }));

      allAffectedProductsToSave = updatedGroup;
      const otherProducts = products.filter(p => getProductGroupKey(p) !== oldGroupKey);
      nextAllProducts = [...otherProducts, ...updatedGroup];
    } else {
      // Category/Subcategory changed — update both old and new groups
      const oldGroupItems = getGroupSortedProducts(products, oldGroupKey).filter(p => p.id !== updatedProduct.id);
      const updatedOldGroup = oldGroupItems.map((item, idx) => ({
        ...item,
        sortOrder: idx + 1
      }));

      const newGroupItems = getGroupSortedProducts(products, newGroupKey).filter(p => p.id !== updatedProduct.id);
      const maxPos = newGroupItems.length + 1;
      const targetPos = (updatedProduct.sortOrder && updatedProduct.sortOrder >= 1)
        ? Math.min(Math.max(1, updatedProduct.sortOrder), maxPos)
        : maxPos;

      const newGroupList = [...newGroupItems];
      newGroupList.splice(targetPos - 1, 0, updatedProduct);
      const updatedNewGroup = newGroupList.map((item, idx) => ({
        ...item,
        sortOrder: idx + 1
      }));

      allAffectedProductsToSave = [...updatedOldGroup, ...updatedNewGroup];
      const otherProducts = products.filter(
        p => getProductGroupKey(p) !== oldGroupKey && getProductGroupKey(p) !== newGroupKey
      );
      nextAllProducts = [...otherProducts, ...updatedOldGroup, ...updatedNewGroup];
    }

    // Only sync the updated product plus any items whose sortOrder actually shifted
    const productsToSync = allAffectedProductsToSave.filter(
      item => item.id === updatedProduct.id || prevOrderById.get(item.id) !== item.sortOrder
    );

    if (isSupabaseConnected) {
      const result = await upsertMultipleSupabaseProducts(productsToSync);
      if (!result.success) {
        throw new Error(result.error || "Failed to update product in Supabase database. Please try again.");
      }
    }

    setProducts(nextAllProducts);
    await persistCache(nextAllProducts);
  };

  const deleteProduct = async (id: string) => {
    mutationVersionRef.current += 1;
    const prevOrderById = new Map(products.map(p => [p.id, p.sortOrder]));

    const toDelete = products.find(p => p.id === id);
    let updatedGroup: Product[] = [];

    if (toDelete) {
      const groupKey = getProductGroupKey(toDelete);
      const remainingInGroup = getGroupSortedProducts(products, groupKey).filter(p => p.id !== id);
      updatedGroup = remainingInGroup.map((item, idx) => ({
        ...item,
        sortOrder: idx + 1
      }));
    }

    let nextAllProducts: Product[] = [];
    if (toDelete) {
      const groupKey = getProductGroupKey(toDelete);
      const otherProducts = products.filter(p => getProductGroupKey(p) !== groupKey && p.id !== id);
      nextAllProducts = [...otherProducts, ...updatedGroup];
    } else {
      nextAllProducts = products.filter(p => p.id !== id);
    }

    if (isSupabaseConnected) {
      const deleteResult = await deleteSupabaseProduct(id);
      if (!deleteResult.success) {
        throw new Error(deleteResult.error || "Failed to delete product from Supabase database.");
      }

      const reorderedItems = updatedGroup.filter(
        item => prevOrderById.get(item.id) !== item.sortOrder
      );
      if (reorderedItems.length > 0) {
        const reorderResult = await upsertMultipleSupabaseProducts(reorderedItems);
        if (!reorderResult.success) {
          console.warn("Product deleted, but failed to update sort order for remaining items:", reorderResult.error);
        }
      }
    }

    setProducts(nextAllProducts);
    await persistCache(nextAllProducts);
  };

  return (
    <ProductsContext.Provider value={{ 
      products, 
      addProduct, 
      updateProduct, 
      deleteProduct, 
      isLoading,
      isSupabaseConnected,
      refreshProducts
    }}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error("useProducts must be used within a ProductsProvider");
  }
  return context;
}

