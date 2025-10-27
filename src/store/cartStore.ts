import { create } from "zustand";
// import { persist } from "zustand/middleware"; // Comentado temporalmente para debug
import { CartItem } from "@/types/cart";

interface CartState {
  items: CartItem[];

  // Acciones
  addToCart: (item: Omit<CartItem, "quantity">) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
  isInCart: (productId: string) => boolean;
}

export const useCartStore = create<CartState>()(
  // persist(
  (set, get) => ({
    items: [],

    // Añadir al carrito
    addToCart: (item) => {
      set((state) => {
        // Buscar si el producto ya existe
        const existingItem = state.items.find((i) => i.productId === item.productId);

        if (existingItem) {
          // Si existe: incrementar cantidad
          return {
            items: state.items.map((i) =>
              i.productId === item.productId ? { ...i, quantity: i.quantity + 1 } : i
            ),
          };
        }

        // Si no existe: agregar nuevo item con quantity: 1
        return { items: [...state.items, { ...item, quantity: 1 }] };
      });
    },

    // Remover del carrito
    removeFromCart: (productId) => {
      set((state) => ({
        items: state.items.filter((i) => i.productId !== productId),
      }));
    },

    // Actualizar cantidad
    updateQuantity: (productId, quantity) => {
      if (quantity <= 0) {
        get().removeFromCart(productId);
        return;
      }

      set((state) => ({
        items: state.items.map((i) => (i.productId === productId ? { ...i, quantity } : i)),
      }));
    },

    // Vaciar carrito
    clearCart: () => set({ items: [] }),

    // Calcular precio total
    getTotalPrice: () => {
      return get().items.reduce((total, item) => total + item.price * item.quantity, 0);
    },

    // Contar items totales
    getTotalItems: () => {
      return get().items.reduce((total, item) => total + item.quantity, 0);
    },

    // Verificar si está en carrito
    isInCart: (productId) => {
      return get().items.some((i) => i.productId === productId);
    },
  })
  // {
  //   name: "cart-storage", // Clave en localStorage
  // }
  // )
);
