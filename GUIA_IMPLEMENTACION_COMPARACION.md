# ⚖️ Guía Completa: Implementación de Comparación de Productos

## 📋 Tabla de Contenidos

1. [Introducción](#introducción)
2. [Arquitectura de la Solución](#arquitectura-de-la-solución)
3. [Paso 1: Integrar useCompare en ProductDetail](#paso-1-integrar-usecompare-en-productdetail)
4. [Paso 2: Agregar Botón de Comparación](#paso-2-agregar-botón-de-comparación)
5. [Paso 3: Implementar CompareButton Component](#paso-3-implementar-comparebutton-component)
6. [Paso 4: Página de Comparación](#paso-4-página-de-comparación)
7. [Paso 5: Indicador en Header](#paso-5-indicador-en-header)
8. [Flujo Completo](#flujo-completo)

---

## Introducción

Esta guía te enseñará cómo implementar un sistema completo de comparación de productos usando el hook `useCompare` que ya existe en tu proyecto.

### Características Principales

- ✅ Comparar hasta 3 productos simultáneamente
- ✅ Tabla comparativa de especificaciones
- ✅ Persistencia en localStorage
- ✅ Indicador visual en tiempo real
- ✅ Límite máximo de 3 productos

---

## Arquitectura de la Solución

```
┌─────────────────────────────────────────────────────────────┐
│                      useCompare Hook                         │
│  - Límite: 3 productos (MAX_COMPARE_PRODUCTS)              │
│  - Persistencia: localStorage                               │
│  - Funciones: add, remove, clear, isInCompare, canAddMore  │
└────────────────────┬────────────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
        ▼            ▼            ▼
┌───────────┐  ┌──────────┐  ┌─────────────┐
│  ProductDetail │ CompareButton │  ComparePage  │
│  (Integración) │  (Botones)   │  (Tabla)     │
└───────────┘  └──────────┘  └─────────────┘
```

---

## Paso 1: Integrar useCompare en ProductDetail

### 1.1. Modificar ProductDetail.tsx

**Archivo:** `src/components/ProductDetail.tsx`

```typescript
import { useCompare } from "@/hooks";

export default function ProductDetail({ product }: ProductDetailProps): JSX.Element {
  // ... existing hooks ...

  // Agregar hook de comparación
  const { addToCompare, removeFromCompare, isInCompare, canAddMore } = useCompare();
  const isProductInCompare = isInCompare(product.id);

  const handleToggleCompare = () => {
    if (isProductInCompare) {
      removeFromCompare(product.id);
    } else {
      addToCompare(product);
    }
  };

  // ... resto del código ...
}
```

**¿Qué hace esto?**

- `addToCompare`: Agrega el producto al array de comparación (máx 3)
- `removeFromCompare`: Quita el producto del array
- `isInCompare`: Verifica si el producto ya está en comparación
- `canAddMore`: Verifica si se pueden agregar más productos (máx 3)

---

## Paso 2: Agregar Botón de Comparación

### 2.1. Crear CompareButton.tsx

**Archivo:** `src/components/ui/CompareButton.tsx`

```typescript
"use client";

import { JSX } from "react";
import { GitCompare } from "lucide-react";

interface CompareButtonProps {
  isInCompare: boolean;
  canAddMore: boolean;
  onToggle: () => void;
  variant?: "icon" | "full";
  className?: string;
}

export const CompareButton = ({
  isInCompare,
  canAddMore,
  onToggle,
  variant = "icon",
  className = "",
}: CompareButtonProps): JSX.Element => {
  const baseClasses =
    "flex items-center gap-2 transition-all hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-lg p-2";
  const colorClasses = isInCompare
    ? "text-blue-600 bg-blue-50"
    : canAddMore
    ? "text-gray-600 hover:bg-gray-100"
    : "text-gray-400 bg-gray-50 cursor-not-allowed";

  const iconClasses = isInCompare ? "fill-current" : "";

  const getButtonText = () => {
    if (isInCompare) return "En comparar";
    if (!canAddMore) return "Límite alcanzado";
    return "Comparar";
  };

  if (variant === "icon") {
    return (
      <button
        onClick={onToggle}
        disabled={!canAddMore && !isInCompare}
        className={`${baseClasses} ${colorClasses} ${className}`}
        aria-label={getButtonText()}
        title={getButtonText()}
      >
        <GitCompare className={`w-5 h-5 ${iconClasses}`} />
      </button>
    );
  }

  return (
    <button
      onClick={onToggle}
      disabled={!canAddMore && !isInCompare}
      className={`${baseClasses} ${colorClasses} ${className}`}
      aria-label={getButtonText()}
    >
      <GitCompare className={`w-5 h-5 ${iconClasses}`} />
      <span className="font-medium text-sm">{getButtonText()}</span>
    </button>
  );
};
```

---

## Paso 3: Actualizar ProductActions (Desktop)

### 3.1. Modificar ProductActions.tsx

**Archivo:** `src/components/ui/ProductActions.tsx`

```typescript
import { CompareButton } from "./CompareButton";

interface ProductActionsProps {
  // ... existing props ...
  isInCompare: boolean;
  canAddMore: boolean;
  onToggleCompare: () => void;
}

export const ProductActions = ({
  // ... existing props ...
  isInCompare,
  canAddMore,
  onToggleCompare,
}: ProductActionsProps) => {
  return (
    <div className="flex flex-col gap-2">
      {/* ... existing buttons ... */}

      {/* Compare Button */}
      <CompareButton variant="full" isInCompare={isInCompare} canAddMore={canAddMore} onToggle={onToggleCompare} />
    </div>
  );
};
```

### 3.2. Integrar en ProductDetail

```typescript
<ProductActions
  // ... existing props ...
  isInCompare={isProductInCompare}
  canAddMore={canAddMore}
  onToggleCompare={handleToggleCompare}
/>
```

---

## Paso 4: Página de Comparación

### 4.1. Crear Página de Comparación

**Archivo:** `src/app/comparar/page.tsx`

```typescript
"use client";

import { useCompare } from "@/hooks/useCompare";
import { CompareProducts } from "@/components/ui/CompareProducts";
import { MercadoLibreHeader } from "@/components/ui/MercadoLibreHeader";
import { RelatedSearchesBar } from "@/components/ui/RelatedSearchesBar";
import { Footer } from "@/components/ui/Footer";
import { footerData } from "@/data/footerData";
import LoadingSpinner from "@/components/LoadingSpinner";
import { GitCompare } from "lucide-react";
import Link from "next/link";

export default function ComparePage() {
  const { products, isLoading, removeFromCompare, clearCompare } = useCompare();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <MercadoLibreHeader />
        <RelatedSearchesBar />
        <main className="flex-1 flex items-center justify-center">
          <LoadingSpinner />
        </main>
        <Footer data={footerData} />
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <MercadoLibreHeader />
        <RelatedSearchesBar />
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
          <div className="text-center py-16">
            <GitCompare className="w-20 h-20 mx-auto text-gray-300 mb-4" />
            <h1 className="text-3xl font-bold mb-2">No tienes productos para comparar</h1>
            <p className="text-gray-600 mb-6">Agrega hasta 3 productos para compararlos lado a lado</p>
            <Link
              href="/productos/MLA50303499"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
            >
              Ver productos
            </Link>
          </div>
        </main>
        <Footer data={footerData} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <MercadoLibreHeader />
      <RelatedSearchesBar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Comparar Productos</h1>

        <CompareProducts products={products} onRemove={removeFromCompare} onClear={clearCompare} />

        {/* Agregar más productos */}
        {products.length < 3 && (
          <div className="mt-6 text-center">
            <p className="text-gray-600 mb-4">
              Puedes agregar hasta {3 - products.length} producto{products.length === 1 ? " más" : "s más"} para
              comparar
            </p>
            <Link
              href="/productos/MLA50303499"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
            >
              Buscar más productos
            </Link>
          </div>
        )}
      </main>
      <Footer data={footerData} />
    </div>
  );
}
```

---

## Paso 5: Indicador en Header

### 5.1. Crear CompareIcon.tsx

**Archivo:** `src/components/ui/CompareIcon.tsx`

```typescript
"use client";

import { useState, useEffect, JSX } from "react";
import { GitCompare } from "lucide-react";
import Link from "next/link";
import { useCompare } from "@/hooks/useCompare";

export function CompareIcon(): JSX.Element {
  const { products } = useCompare();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const compareCount = mounted ? products.length : 0;

  return (
    <Link href="/comparar" className="relative group">
      <GitCompare className="w-6 h-6 text-gray-700 group-hover:text-blue-600 transition-colors" />
      {mounted && compareCount > 0 && (
        <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
          {compareCount}
        </span>
      )}
    </Link>
  );
}
```

### 5.2. Integrar en MercadoLibreHeader

```typescript
import { CompareIcon } from "./CompareIcon";

// En la sección de acciones del usuario (Desktop)
<div className="hidden lg:flex items-center gap-4 text-sm ml-auto">
  <div className="flex items-center gap-3">
    <a href="#" className="text-gray-600 hover:text-blue-600">
      Creá tu cuenta
    </a>
    <a href="#" className="text-gray-600 hover:text-blue-600">
      Ingresá
    </a>
    <a href="#" className="text-gray-600 hover:text-blue-600">
      Mis compras
    </a>
    <CompareIcon />
    <CartIcon />
  </div>
</div>;
```

---

## Flujo Completo

```
┌─────────────────────────────────────────────────────────────┐
│ USUARIO HACE CLIC EN BOTÓN DE COMPARAR                      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ handleToggleCompare() ejecuta                              │
│ - isInCompare() → removeFromCompare()                      │
│ - else → addToCompare()                                    │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ useCompare actualiza el estado                             │
│ - Valida límite de 3 productos                            │
│ - Agrega o quita producto del array                       │
│ - Guarda en localStorage automáticamente                  │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ Componentes re-renderizan con nuevo estado                 │
│ - Botón cambia a "En comparar"                            │
│ - Badge en header se actualiza                            │
│ - Si llega a 3, botones se deshabilitan                   │
└─────────────────────────────────────────────────────────────┘
```

---

## Límites y Validaciones

### Validaciones en useCompare

```typescript
// Máximo 3 productos
if (prev.length >= MAX_COMPARE_PRODUCTS) {
  setError(`Solo puedes comparar hasta ${MAX_COMPARE_PRODUCTS} productos`);
  return prev;
}

// No duplicados
if (prev.some((p) => p.id === product.id)) {
  return prev; // Ya existe
}
```

### Estados del Botón

1. **No en comparación + hay espacio** → "Comparar" (habilitado)
2. **En comparación** → "En comparar" (habilitado, azul)
3. **Límite alcanzado + no está incluido** → "Límite alcanzado" (deshabilitado)

---

## Resumen de Archivos a Modificar

1. ✅ `src/components/ProductDetail.tsx` - Integrar hook
2. ✅ `src/components/ui/CompareButton.tsx` - Crear componente reutilizable
3. ✅ `src/components/ui/ProductActions.tsx` - Agregar botón desktop
4. ✅ `src/components/ui/ProductMobileActions.tsx` - Agregar botón mobile
5. ✅ `src/app/comparar/page.tsx` - Crear página de comparación
6. ✅ `src/components/ui/CompareIcon.tsx` - Crear icono con badge
7. ✅ `src/components/ui/MercadoLibreHeader.tsx` - Integrar icono
8. ✅ `src/components/ui/CompareProducts.tsx` - Ya existe (reutilizar)

---

## Características Implementadas

- ✅ Comparar hasta 3 productos simultáneamente
- ✅ Límite visual y funcional de 3 productos
- ✅ Persistencia en localStorage
- ✅ Tabla comparativa de especificaciones
- ✅ Comparación de características principales
- ✅ Badge con contador en header
- ✅ Página dedicada de comparación
- ✅ Botón deshabilitado cuando se alcanza el límite
- ✅ Funciona en desktop y mobile
- ✅ Accesibilidad (aria-labels, tooltips)

---

## Componente CompareProducts Existente

Ya tienes `src/components/ui/CompareProducts.tsx` que muestra:

- ✅ Grid de productos con imágenes
- ✅ Comparación de especificaciones en tabla
- ✅ Comparación de características principales
- ✅ Botones de remover individual y limpiar todo
- ✅ Rating y precio de cada producto

Solo necesitas integrarlo en la página `/comparar`.

---

## Diagrama de Estado

```
┌─────────────────────────────────────────────────────────┐
│ Estado: [Producto A]                                    │
│ Botón: "Comparar" (habilitado)                         │
│ Badge: 1                                                │
└─────────────────────────────────────────────────────────┘
                     │
                     ▼ (Click)
┌─────────────────────────────────────────────────────────┐
│ Estado: [Producto A, Producto B]                        │
│ Botón: "En comparar" (habilitado, azul)                │
│ Badge: 2                                                │
└─────────────────────────────────────────────────────────┘
                     │
                     ▼ (Agregar tercer producto)
┌─────────────────────────────────────────────────────────┐
│ Estado: [Producto A, Producto B, Producto C]           │
│ Botón: "En comparar" / "Límite alcanzado" (deshabilitado) │
│ Badge: 3                                                │
└─────────────────────────────────────────────────────────┘
```

---

¡Éxito con la implementación! 🎉
