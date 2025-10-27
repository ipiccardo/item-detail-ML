# 🚀 Guía de Implementación: React Query en Next.js

## 📋 Tabla de Contenidos

1. [Introducción](#introducción)
2. [¿Por qué React Query?](#por-qué-react-query)
3. [Instalación](#instalación)
4. [Paso 1: Configurar el Provider](#paso-1-configurar-el-provider)
5. [Paso 2: Crear Hooks Personalizados](#paso-2-crear-hooks-personalizados)
6. [Paso 3: Actualizar Componentes](#paso-3-actualizar-componentes)
7. [Conceptos Clave](#conceptos-clave)
8. [Ventajas vs Código Anterior](#ventajas-vs-código-anterior)
9. [Troubleshooting](#troubleshooting)

---

## Introducción

Esta guía explica cómo implementamos **React Query** (ahora TanStack Query) en nuestro proyecto Next.js para mejorar la gestión de estado de las peticiones a la API.

### ¿Qué es React Query?

React Query es una librería de gestión de estado **server state** que:

- ✅ Hace caching automático de requests
- ✅ Deduplica peticiones simultáneas
- ✅ Maneja loading/error states automáticamente
- ✅ Re-valida datos cuando es necesario
- ✅ Reduce drasticamente la cantidad de código

---

## ¿Por qué React Query?

### Antes (Estado Manual)

```typescript
// ❌ Código antiguo - Estado manual
const [product, setProduct] = useState<Product | null>(null);
const [isLoading, setIsLoading] = useState(true);
const [error, setError] = useState<string | null>(null);

useEffect(() => {
  const fetchProduct = async () => {
    setIsLoading(true);
    try {
      const data = await fetchProductById(id);
      setProduct(data);
    } catch (err) {
      setError("Error fetching product");
    } finally {
      setIsLoading(false);
    }
  };
  fetchProduct();
}, [id]);
```

**Problemas:**

- 😫 Mucho código repetitivo
- 😫 No hay cache (hace request cada vez)
- 😫 No deduplica requests
- 😫 Estado distribuido en múltiples componentes

### Después (Con React Query)

```typescript
// ✅ Código nuevo - React Query
const {
  data: product,
  isLoading,
  error,
} = useQuery({
  queryKey: ["product", id],
  queryFn: () => fetchProductById(id),
});
```

**Ventajas:**

- ✅ Cache automático
- ✅ Deduplicación
- ✅ Menos código
- ✅ Loading/error automáticos

---

## Instalación

```bash
npm install @tanstack/react-query
```

---

## Paso 1: Configurar el Provider

### 1.1. Crear `src/providers/QueryProvider.tsx`

```typescript
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode, useState, JSX } from "react";

export function QueryProvider({ children }: { children: ReactNode }): JSX.Element {
  // Crear instancia del QueryClient
  // useState garantiza que solo se crea UNA vez
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Cache por 5 minutos
            staleTime: 5 * 60 * 1000,
            // Cache por 10 minutos
            gcTime: 10 * 60 * 1000,
            // Reintentar 3 veces si falla
            retry: 3,
            // No refetch al volver a enfocar la ventana
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
```

**¿Por qué `useState`?**

- En Next.js App Router, necesitamos crear el `QueryClient` en el cliente
- `useState` garantiza que solo se crea una instancia por componente
- Evita crear múltiples instancias en cada render

### 1.2. Envolver la App en `layout.tsx`

```typescript
import { QueryProvider } from "@/providers/QueryProvider";

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
```

---

## Paso 2: Crear Hooks Personalizados

### 2.1. Hook `useProduct`

```typescript
// src/hooks/useProduct.ts

import { useQuery } from "@tanstack/react-query";
import { Product } from "@/types/product";

/**
 * Fetch function
 */
async function fetchProduct(productId: string): Promise<Product> {
  const response = await fetch(`/api/products/${productId}`);

  if (!response.ok) {
    throw new Error("Error al cargar el producto");
  }

  return response.json();
}

/**
 * Hook personalizado usando React Query
 */
export function useProduct(productId: string) {
  return useQuery({
    queryKey: ["product", productId],
    queryFn: () => fetchProduct(productId),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}
```

### 2.2. Hook `useRelatedProductsService`

```typescript
// src/hooks/useRelatedProductsService.ts

import { useQuery } from "@tanstack/react-query";
import { RelatedProductsService } from "@/services/relatedProductsService";

export const useRelatedProductsService = (currentProductId: string, limit: number = 4) => {
  return useQuery({
    queryKey: ["relatedProducts", currentProductId, limit],
    queryFn: () => RelatedProductsService.getRelatedProducts(currentProductId, limit),
    staleTime: 5 * 60 * 1000,
    enabled: !!currentProductId, // Solo ejecutar si hay productId
  });
};
```

---

## Paso 3: Actualizar Componentes

### 3.1. Antes (Estado Manual)

```typescript
// ❌ Código antiguo
export default function ProductPage() {
  const { product, isLoading, error } = useProduct(productId);

  if (isLoading) return <LoadingSpinner />;
  if (error) return <Error />;
  if (!product) return <NotFound />;

  return <ProductDetail product={product} />;
}
```

### 3.2. Después (React Query)

```typescript
// ✅ Código nuevo
export default function ProductPage() {
  // React Query retorna { data, isLoading, error }
  const { data: product, isLoading, error } = useProduct(productId);

  if (isLoading) return <LoadingSpinner />;
  if (error) return <Error />;
  if (!product) return <NotFound />;

  return <ProductDetail product={product} />;
}
```

**Cambio clave:** `product` ahora es `data: product`

---

## Conceptos Clave

### 1. Query Key

```typescript
queryKey: ["product", productId];
```

- Identificador único del query en el cache
- Si cambia `productId`, React Query hace un nuevo request
- Se usa para invalidar/queries relacionadas

### 2. Query Function

```typescript
queryFn: () => fetchProduct(productId);
```

- Función que hace el fetch
- Debe retornar una Promise
- Los errores se manejan automáticamente

### 3. Stale Time

```typescript
staleTime: 5 * 60 * 1000; // 5 minutos
```

- Tiempo que los datos se consideran "frescos"
- Durante este tiempo, NO se re-fetch automáticamente
- Mejora performance

### 4. Cache Time (Garbage Collection)

```typescript
gcTime: 10 * 60 * 1000; // 10 minutos
```

- Tiempo que los datos permanecen en cache
- Después de este tiempo, se eliminan del cache
- Si vuelves a pedirlos, se hace nuevo request

### 5. Enabled

```typescript
enabled: !!currentProductId;
```

- Permite "desactivar" un query
- Útil para esperar que haya datos necesarios

---

## Ventajas vs Código Anterior

### 1. Cache Automático

**Antes:**

```typescript
// Cada vez que navegas a /productos/123, hace un nuevo request
GET / api / products / 123;
```

**Ahora:**

```typescript
// Primera vez: hace request
// Segunda vez: retorna cache (sin request!)
```

### 2. Deduplicación

**Antes:**

```typescript
// Si 3 componentes piden el mismo producto, hace 3 requests
Component1: GET / api / products / 123;
Component2: GET / api / products / 123;
Component3: GET / api / products / 123;
```

**Ahora:**

```typescript
// Solo hace UN request y comparte el resultado
Component1, 2, 3: UN SOLO GET /api/products/123
```

### 3. Menos Código

**Antes:** ~50 líneas de código por hook
**Ahora:** ~15 líneas de código por hook

### 4. Loading States Mejorados

React Query incluye estados adicionales:

```typescript
const {
  data,           // Datos
  isLoading,      // Primera carga
  isFetching,     // Re-validando en background
  isError,        // Hubo error
  error,          // Objeto del error
  isSuccess,      // Cargó correctamente
  refetch,        // Función para re-fetch manual
} = useQuery(...)
```

---

## Troubleshooting

### Error: "TypeError: Cannot read property 'data' of undefined"

**Problema:** Intentando acceder a `product` directamente en lugar de `data`

**Solución:**

```typescript
// ❌ INCORRECTO
const { product } = useProduct(id);

// ✅ CORRECTO
const { data: product } = useProduct(id);
```

### Error: "QueryClient has not been set yet"

**Problema:** Componente está fuera del `QueryProvider`

**Solución:**
Verificar que `<QueryProvider>` envuelve tu app en `layout.tsx`

### Query se ejecuta infinitamente

**Problema:** Query key no es estable o queryFn depende de variables

**Solución:**

```typescript
// ❌ MAL - Query key cambiando
const [count, setCount] = useState(0);
const { data } = useQuery({
  queryKey: ["product", count], // ❌ Cambia en cada render
  queryFn: fetchProduct,
});

// ✅ BIEN - Query key estable
const { data } = useQuery({
  queryKey: ["product", productId], // ✅ Solo cambia si productId cambia
  queryFn: () => fetchProduct(productId),
});
```

---

## 🎉 ¡Listo!

Ahora tu app tiene:

- ✅ Cache automático de requests
- ✅ Deduplicación de peticiones
- ✅ Loading/error states automáticos
- ✅ Menos código
- ✅ Mejor performance

**Próximos pasos sugeridos:**

1. Agregar DevTools de React Query para debugging
2. Implementar invalidación de queries
3. Agregar optimistic updates
4. Implementar infinite queries para paginación
