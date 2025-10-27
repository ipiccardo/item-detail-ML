import { create } from "zustand";
import { Product } from "@/types/product";
import { MAX_COMPARE_PRODUCTS } from "@/types/compare";

interface CompareState {
  products: Product[];
  isLoading: boolean;
  error: string | null;

  // Acciones
  addToCompare: (product: Product) => void;
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;
  canAddMore: () => boolean;
  isInCompare: (productId: string) => boolean;
}

export const useCompareStore = create<CompareState>()((set, get) => ({
  products: [],
  isLoading: false,
  error: null,

  // Agregar a comparación
  addToCompare: (product: Product): void => {
    set((state) => {
      // Verificar si ya está en comparación
      if (state.products.some((p) => p.id === product.id)) {
        return state;
      }

      // Verificar límite
      if (state.products.length >= MAX_COMPARE_PRODUCTS) {
        return {
          ...state,
          error: `Solo puedes comparar hasta ${MAX_COMPARE_PRODUCTS} productos`,
        };
      }

      const newProducts = [...state.products, product];
      // Guardar en localStorage
      localStorage.setItem("meli_compare", JSON.stringify(newProducts));
      return {
        products: newProducts,
        error: null,
      };
    });
  },

  // Remover de comparación
  removeFromCompare: (productId: string): void => {
    set((state) => {
      const newProducts = state.products.filter((p) => p.id !== productId);
      // Guardar en localStorage
      localStorage.setItem("meli_compare", JSON.stringify(newProducts));
      return {
        products: newProducts,
        error: null,
      };
    });
  },

  // Limpiar comparación
  clearCompare: (): void => {
    localStorage.setItem("meli_compare", JSON.stringify([]));
    set({ products: [], error: null });
  },

  // Verificar si se pueden agregar más
  canAddMore: (): boolean => {
    return get().products.length < MAX_COMPARE_PRODUCTS;
  },

  // Verificar si está en comparación
  isInCompare: (productId: string): boolean => {
    return get().products.some((p) => p.id === productId);
  },
}));

// Cargar productos de comparación del localStorage al iniciar
if (typeof window !== "undefined") {
  const stored = localStorage.getItem("meli_compare");
  if (stored) {
    try {
      const products = JSON.parse(stored);
      useCompareStore.setState({ products });
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error("Error loading compare products from localStorage:", err);
    }
  }
}
