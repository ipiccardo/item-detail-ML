# 🛒 Guía Completa: Implementación de Carrito de Compras con Zustand

## 📋 Tabla de Contenidos

1. [Introducción](#introducción)
2. [Paso 1: Instalación de Zustand](#paso-1-instalación-de-zustand)
3. [Paso 2: Crear los Tipos TypeScript](#paso-2-crear-los-tipos-typescript)
4. [Paso 3: Crear el Store de Zustand](#paso-3-crear-el-store-de-zustand)
5. [Paso 4: Crear el Componente CartIcon](#paso-4-crear-el-componente-carticon)
6. [Paso 5: Crear el Hook useProductActions](#paso-5-crear-el-hook-useproductactions)
7. [Paso 6: Integrar con el Botón "Agregar al Carrito"](#paso-6-integrar-con-el-botón-agregar-al-carrito)
8. [Paso 7: Crear la Página del Carrito](#paso-7-crear-la-página-del-carrito)
9. [Paso 8: Testing y Debugging](#paso-8-testing-y-debugging)
10. [Troubleshooting Común](#troubleshooting-común)

---

## Introducción

Esta guía te enseñará cómo implementar un carrito de compras completo usando **Zustand** (una librería de gestión de estado global para React) y **TypeScript**.

### ¿Por qué Zustand?

- ✅ **Ligero**: Solo ~2KB
- ✅ **Sin boilerplate**: No necesitas Providers ni acciones complejas
- ✅ **TypeScript first-class**: Tipado perfecto sin configuración adicional
- ✅ **Performance**: Solo re-renderiza los componentes que necesitan actualizarse
- ✅ **Persistencia**: Middleware para guardar en localStorage automáticamente

---

## Paso 1: Instalación de Zustand

```bash
npm install zustand
```

---

## Paso 2: Crear los Tipos TypeScript

Crea el archivo `src/types/cart.ts`:

```typescript
/**
 * Interfaz que define un item del carrito
 */
export interface CartItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  image: string;
  selectedColor?: string;
  selectedStorage?: string;
  stock: number;
}
```

**¿Qué incluye cada campo?**

- `productId`: ID único del producto
- `title`: Nombre del producto
- `price`: Precio unitario
- `quantity`: Cantidad seleccionada por el usuario
- `image`: URL de la imagen del producto
- `selectedColor/selectedStorage`: Variantes del producto (opcional)
- `stock`: Stock disponible

---

## Paso 3: Crear el Store de Zustand

Crea el archivo `src/store/cartStore.ts`:

### 3.1. Importar Zustand

```typescript
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartItem } from "@/types/cart";
```

### 3.2. Definir la Interfaz del Estado

```typescript
interface CartState {
  // Estado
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
```

**Explicación:**

- `items`: Array que contiene todos los productos en el carrito
- `addToCart`: Recibe un item SIN `quantity` porque lo inicializa en 1
- Todas las demás son acciones para manipular el carrito

### 3.3. Crear el Store

```typescript
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      // Estado inicial
      items: [],

      // Añadir al carrito
      addToCart: (item) => {
        set((state) => {
          // Buscar si el producto ya existe
          const existingItem = state.items.find((i) => i.productId === item.productId);

          if (existingItem) {
            // Si existe: incrementar cantidad
            return {
              items: state.items.map((i) => (i.productId === item.productId ? { ...i, quantity: i.quantity + 1 } : i)),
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
    }),
    {
      name: "cart-storage", // Clave en localStorage
    }
  )
);
```

**Explicación de conceptos:**

1. **`create<CartState>()`**: Crea el store con tipado TypeScript
2. **`persist()`**: Middleware que guarda automáticamente en localStorage
3. **`set((state) => {...})`**: Actualiza el estado de forma inmutable
4. **`get()`**: Lee el estado sin causar re-renders

---

## Paso 4: Crear el Componente CartIcon

Crea el archivo `src/components/ui/CartIcon.tsx`:

```typescript
"use client";

import { useState, useEffect, JSX } from "react";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";

export function CartIcon(): JSX.Element {
  // Obtener items del carrito del store
  const items = useCartStore((state) => state.items);

  // Estado para evitar hydration errors
  const [mounted, setMounted] = useState(false);

  // Solo renderizar badge después del mount
  useEffect(() => {
    setMounted(true);
  }, []);

  // Calcular total de items
  const totalItems = mounted ? items.reduce((total, item) => total + item.quantity, 0) : 0;

  return (
    <Link href="/cart" className="relative group">
      <ShoppingCart className="w-6 h-6 text-gray-700 group-hover:text-blue-600 transition-colors" />

      {/* Badge con contador */}
      {mounted && totalItems > 0 && (
        <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
          {totalItems}
        </span>
      )}
    </Link>
  );
}
```

**Conceptos clave:**

1. **`const items = useCartStore((state) => state.items)`**: Suscripción al array de items. El componente se re-renderiza solo cuando `items` cambia.
2. **`mounted` state**: Evita hydration errors (diferencia entre HTML server y client)
3. **Cálculo dinámico**: `reduce()` suma todas las cantidades

---

## Paso 5: Crear el Hook useProductActions

Crea el archivo `src/hooks/useProductActions.ts`:

```typescript
import { useCallback } from "react";
import { useCartStore } from "@/store/cartStore";
import { Product } from "@/types/product";

interface ProductActionsParams {
  product: Product;
  quantity: number;
  selectedVariants?: {
    color?: string;
    storage?: string;
  };
}

export const useProductActions = ({ product, quantity, selectedVariants }: ProductActionsParams) => {
  const addToCart = useCartStore((state) => state.addToCart);

  const handleAddToCart = useCallback(() => {
    // Construir el objeto del item
    const itemToAdd = {
      productId: product.id,
      title: product.title,
      price: product.price.amount,
      image: product.images[0],
      selectedColor: selectedVariants?.color,
      selectedStorage: selectedVariants?.storage,
      stock: product.stock,
    };

    // Llamar a la acción del store
    addToCart(itemToAdd);
  }, [product, addToCart, selectedVariants, quantity]);

  return { handleAddToCart };
};
```

**¿Por qué un hook separado?**

- Encapsula la lógica de agregar productos
- Reutilizable en múltiples componentes
- Fácil de testear
- Separa responsabilidades

---

## Paso 6: Integrar con el Botón "Agregar al Carrito"

En tu componente (por ejemplo, `SellerInfoCard.tsx`):

```typescript
import { useProductActions } from "@/hooks/useProductActions";

function MyComponent({ product, selectedVariants, quantity }) {
  const { handleAddToCart } = useProductActions({
    product,
    quantity,
    selectedVariants,
  });

  return <button onClick={handleAddToCart}>Agregar al carrito</button>;
}
```

**¿Qué sucede cuando el usuario hace clic?**

1. `handleAddToCart` se ejecuta
2. Construye el objeto `itemToAdd`
3. Llama a `addToCart()` del store
4. El store actualiza el estado
5. Todos los componentes suscritos (como `CartIcon`) se re-renderizan automáticamente
6. El badge se actualiza en tiempo real

---

## Paso 7: Crear la Página del Carrito

Crea el archivo `src/app/cart/page.tsx`:

```typescript
"use client";

import { useCartStore } from "@/store/cartStore";

export default function CartPage() {
  // Obtener datos del store
  const items = useCartStore((state) => state.items);
  const getTotalPrice = useCartStore((state) => state.getTotalPrice);
  const getTotalItems = useCartStore((state) => state.getTotalItems);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const updateQuantity = useCartStore((state) => state.updateQuantity);

  const total = getTotalPrice();
  const totalItems = getTotalItems();

  if (items.length === 0) {
    return <div>Carrito vacío</div>;
  }

  return (
    <div>
      <h1>Tu carrito ({totalItems} productos)</h1>

      {/* Lista de items */}
      {items.map((item) => (
        <div key={item.productId}>
          <img src={item.image} alt={item.title} />
          <h3>{item.title}</h3>
          <p>${item.price}</p>

          {/* Controles de cantidad */}
          <button onClick={() => updateQuantity(item.productId, item.quantity - 1)}>-</button>
          <span>{item.quantity}</span>
          <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</button>

          {/* Eliminar */}
          <button onClick={() => removeFromCart(item.productId)}>Eliminar</button>
        </div>
      ))}

      {/* Total */}
      <div>
        <p>Total: ${total}</p>
        <button>Continuar con la compra</button>
      </div>
    </div>
  );
}
```

---

## Paso 8: Testing y Debugging

### Verificar que funciona

1. **Abre la consola del navegador** (F12)
2. **Ejecuta en la consola:**

   ```javascript
   // Ver el estado actual
   console.log(useCartStore.getState());

   // Ver items
   console.log(useCartStore.getState().items);

   // Ver localStorage
   console.log(localStorage.getItem("cart-storage"));
   ```

### Problema común: El badge no se actualiza

**Causa:** El componente no está suscrito correctamente al store.

**Solución:**

```typescript
// ❌ INCORRECTO - No se suscribe al array
const items = useCartStore((state) => state.getTotalItems());

// ✅ CORRECTO - Se suscribe al array
const items = useCartStore((state) => state.items);
```

### Problema común: Hydration errors

**Síntoma:** "Hydration failed because the server rendered HTML didn't match the client"

**Solución:**

```typescript
const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
}, []);

// Solo renderizar badge después del mount
{
  mounted && totalItems > 0 && <Badge />;
}
```

---

## Troubleshooting Común

### ❌ El badge no aparece

- ✅ Verifica que `CartIcon` está importado en el header
- ✅ Verifica que `mounted` es `true`
- ✅ Verifica que `totalItems > 0`

### ❌ Los items no persisten al recargar

- ✅ Verifica que `persist` middleware está habilitado
- ✅ Verifica la clave de localStorage (`name: "cart-storage"`)
- ✅ Limpia el localStorage: `localStorage.clear()`

### ❌ El componente no se re-renderiza

- ✅ Usa selector específico: `(state) => state.items`
- ✅ No uses `get()` dentro del render, solo dentro de funciones del store

---

## 🎉 ¡Listo!

Ya tienes un carrito de compras completamente funcional con:

- ✅ Estado global con Zustand
- ✅ Persistencia en localStorage
- ✅ Actualización en tiempo real
- ✅ TypeScript seguro
- ✅ Performance optimizado

**Próximos pasos sugeridos:**

1. Agregar animaciones al agregar items
2. Implementar notificaciones toast
3. Agregar validación de stock
4. Implementar checkout
