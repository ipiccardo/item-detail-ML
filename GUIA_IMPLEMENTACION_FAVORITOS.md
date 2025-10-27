# ❤️ Guía Completa: Implementación de Favoritos

## 📋 Tabla de Contenidos

1. [Introducción](#introducción)
2. [Arquitectura de la Solución](#arquitectura-de-la-solución)
3. [Paso 1: Integrar useFavorites en ProductDetail](#paso-1-integrar-usefavorites-en-productdetail)
4. [Paso 2: Actualizar ProductHeader con Funcionalidad](#paso-2-actualizar-productheader-con-funcionalidad)
5. [Paso 3: Agregar Botón en ProductMobileActions](#paso-3-agregar-botón-en-productmobileactions)
6. [Paso 4: Página de Favoritos](#paso-4-página-de-favoritos)
7. [Paso 5: Indicador en Header](#paso-5-indicador-en-header)
8. [Flujo Completo](#flujo-completo)

---

## Introducción

Esta guía te enseñará cómo implementar un sistema completo de favoritos usando el hook `useFavorites` que ya existe en tu proyecto.

### ¿Qué aprenderás?

- ✅ Cómo integrar favoritos en componentes existentes
- ✅ Cómo mostrar estado de favorito en tiempo real
- ✅ Cómo persistir favoritos en localStorage
- ✅ Cómo crear una página de favoritos completa

---

## Arquitectura de la Solución

```
┌─────────────────────────────────────────────────────────────┐
│                     useFavorites Hook                        │
│  - Gestiona estado con localStorage                         │
│  - Funciones: toggleFavorite, isFavorite, add, remove       │
└────────────────────┬────────────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
        ▼            ▼            ▼
┌───────────┐  ┌──────────┐  ┌─────────────┐
│ ProductHeader │ProductMobile│   FavoritesPage   │
│  (Desktop) │  │  Actions  │   (Lista)     │
└───────────┘  └──────────┘  └─────────────┘
```

---

## Paso 1: Integrar useFavorites en ProductDetail

### 1.1. Modificar ProductDetail.tsx

**Archivo:** `src/components/ProductDetail.tsx`

```typescript
import { useFavorites } from "@/hooks";

export default function ProductDetail({ product }: ProductDetailProps): JSX.Element {
  // ... existing hooks ...

  // Agregar hook de favoritos
  const { toggleFavorite, isFavorite } = useFavorites();
  const isProductFavorite = isFavorite(product.id);

  const handleToggleFavorite = () => {
    toggleFavorite(product.id);
  };

  // ... resto del código ...
}
```

**¿Qué hace esto?**

- `toggleFavorite`: Cambia el estado del favorito (agregar/quitar)
- `isFavorite`: Verifica si el producto está en favoritos
- `isProductFavorite`: Estado booleano para renderizado

---

## Paso 2: Actualizar ProductHeader con Funcionalidad

### 2.1. Modificar ProductHeader.tsx

**Archivo:** `src/components/ui/ProductHeader.tsx`

```typescript
import { JSX } from "react";
import { Heart } from "lucide-react";
import { formatNumber, generateStars } from "@/lib/utils";

interface ProductHeaderProps {
  title: string;
  rating: {
    average: number;
    totalReviews: number;
  };
  sales: number;
  isFavorite: boolean; // ← NUEVO
  onToggleFavorite: () => void; // ← NUEVO
}

export const ProductHeader = ({
  title,
  rating,
  sales,
  isFavorite, // ← NUEVO
  onToggleFavorite, // ← NUEVO
}: ProductHeaderProps): JSX.Element => {
  return (
    <>
      {/* ... existing code ... */}

      {/* Desktop: Status and Actions */}
      <div className="hidden lg:flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-sm ml-text-secondary">
          <span>Nuevo</span>
          <span>|</span>
          <span>+{formatNumber(sales)} vendidos</span>
        </div>
        <button
          onClick={onToggleFavorite} // ← NUEVO
          className={`ml-heart-button transition-colors ${
            isFavorite ? "text-red-600" : "text-gray-400 hover:text-red-600"
          }`}
          aria-label={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
        >
          <Heart className={`w-6 h-6 ${isFavorite ? "fill-current" : ""}`} />
        </button>
      </div>

      {/* ... resto del código ... */}
    </>
  );
};
```

### 2.2. Pasar Props desde ProductDetail

**En ProductDetail.tsx:**

```typescript
<ProductHeader
  title={product.title}
  rating={product.rating}
  sales={product.seller.sales}
  isFavorite={isProductFavorite}
  onToggleFavorite={handleToggleFavorite}
/>
```

---

## Paso 3: Agregar Botón en ProductMobileActions

### 3.1. Crear Componente FavoriteButton.tsx

**Archivo:** `src/components/ui/FavoriteButton.tsx`

```typescript
"use client";

import { JSX } from "react";
import { Heart } from "lucide-react";

interface FavoriteButtonProps {
  isFavorite: boolean;
  onToggle: () => void;
  variant?: "icon" | "full"; // "icon" para solo icono, "full" para con texto
  className?: string;
}

export const FavoriteButton = ({
  isFavorite,
  onToggle,
  variant = "icon",
  className = "",
}: FavoriteButtonProps): JSX.Element => {
  const baseClasses =
    "flex items-center gap-2 transition-all hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 rounded-lg p-2";
  const colorClasses = isFavorite ? "text-red-600 bg-red-50" : "text-gray-600 hover:bg-gray-100";

  const iconClasses = isFavorite ? "fill-current" : "";

  if (variant === "icon") {
    return (
      <button
        onClick={onToggle}
        className={`${baseClasses} ${colorClasses} ${className}`}
        aria-label={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
      >
        <Heart className={`w-5 h-5 ${iconClasses}`} />
      </button>
    );
  }

  return (
    <button
      onClick={onToggle}
      className={`${baseClasses} ${colorClasses} ${className}`}
      aria-label={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
    >
      <Heart className={`w-5 h-5 ${iconClasses}`} />
      <span className="font-medium text-sm">{isFavorite ? "En favoritos" : "Agregar a favoritos"}</span>
    </button>
  );
};
```

### 3.2. Integrar en ProductMobileActions

**Archivo:** `src/components/ui/ProductMobileActions.tsx`

```typescript
import { FavoriteButton } from "./FavoriteButton";

interface ProductMobileActionsProps {
  // ... existing props ...
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export const ProductMobileActions = ({
  // ... existing props ...
  isFavorite,
  onToggleFavorite,
}: ProductMobileActionsProps) => {
  return (
    <div className="lg:hidden space-y-2">
      {/* ... existing buttons ... */}

      {/* Favorites and Share */}
      <div className="flex gap-2">
        <FavoriteButton variant="full" isFavorite={isFavorite} onToggle={onToggleFavorite} className="flex-1" />
        {/* Share button... */}
      </div>
    </div>
  );
};
```

---

## Paso 4: Página de Favoritos

### 4.1. Crear Página de Favoritos

**Archivo:** `src/app/favoritos/page.tsx`

```typescript
"use client";

import { useFavorites } from "@/hooks/useFavorites";
import { useProduct } from "@/hooks/useProduct";
import { MercadoLibreHeader } from "@/components/ui/MercadoLibreHeader";
import { Footer } from "@/components/ui/Footer";
import { footerData } from "@/data/footerData";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Heart } from "lucide-react";
import Link from "next/link";

export default function FavoritesPage() {
  const { favorites, isLoading, removeFromFavorites } = useFavorites();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <MercadoLibreHeader />
        <main className="flex-1 flex items-center justify-center">
          <LoadingSpinner />
        </main>
        <Footer data={footerData} />
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <MercadoLibreHeader />
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
          <div className="text-center py-16">
            <Heart className="w-20 h-20 mx-auto text-gray-300 mb-4" />
            <h1 className="text-3xl font-bold mb-2">No tienes favoritos</h1>
            <p className="text-gray-600 mb-6">Agrega productos a tus favoritos para verlos aquí</p>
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
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Mis Favoritos ({favorites.length})</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((fav) => (
            <FavoriteProductCard key={fav.id} productId={fav.id} onRemove={() => removeFromFavorites(fav.id)} />
          ))}
        </div>
      </main>
      <Footer data={footerData} />
    </div>
  );
}

// Componente auxiliar para mostrar cada producto
function FavoriteProductCard({ productId, onRemove }: { productId: string; onRemove: () => void }) {
  const { product, isLoading, error } = useProduct(productId);

  if (isLoading) {
    return <div className="bg-white rounded-lg p-4 animate-pulse">Cargando...</div>;
  }

  if (error || !product) {
    return null;
  }

  return (
    <Link href={`/productos/${product.id}`}>
      <div className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
        <div className="aspect-square relative">
          <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
          <button
            onClick={(e) => {
              e.preventDefault();
              onRemove();
            }}
            className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
            aria-label="Quitar de favoritos"
          >
            <Heart className="w-5 h-5 text-red-600 fill-current" />
          </button>
        </div>
        <div className="p-4">
          <h3 className="font-semibold mb-2 line-clamp-2">{product.title}</h3>
          <p className="text-xl font-bold text-blue-600">${product.price.amount.toLocaleString()}</p>
        </div>
      </div>
    </Link>
  );
}
```

---

## Paso 5: Indicador en Header

### 5.1. Crear FavoritesIcon.tsx

**Archivo:** `src/components/ui/FavoritesIcon.tsx`

```typescript
"use client";

import { useState, useEffect, JSX } from "react";
import { Heart } from "lucide-react";
import Link from "next/link";
import { useFavorites } from "@/hooks/useFavorites";

export function FavoritesIcon(): JSX.Element {
  const { favorites } = useFavorites();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const favoritesCount = mounted ? favorites.length : 0;

  return (
    <Link href="/favoritos" className="relative group">
      <Heart className="w-6 h-6 text-gray-700 group-hover:text-red-600 transition-colors" />
      {mounted && favoritesCount > 0 && (
        <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
          {favoritesCount}
        </span>
      )}
    </Link>
  );
}
```

### 5.2. Integrar en MercadoLibreHeader

**En MercadoLibreHeader.tsx:**

```typescript
import { FavoritesIcon } from "./FavoritesIcon";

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
    <FavoritesIcon />
    <CartIcon />
  </div>
</div>;
```

---

## Flujo Completo

```
┌─────────────────────────────────────────────────────────────┐
│ USUARIO HACE CLIC EN BOTÓN DE FAVORITO                      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ onToggleFavorite() ejecuta                                 │
│ toggleFavorite(product.id)                                 │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ useFavorites actualiza el estado                           │
│ - Agrega o quita el producto del array                     │
│ - Guarda en localStorage automáticamente                   │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ Componentes re-renderizan con nuevo estado                 │
│ - Heart icon cambia de outline a fill                      │
│ - Badge en header se actualiza                             │
│ - "Agregar" cambia a "En favoritos"                        │
└─────────────────────────────────────────────────────────────┘
```

---

## Resumen de Archivos a Modificar

1. ✅ `src/components/ProductDetail.tsx` - Integrar hook
2. ✅ `src/components/ui/ProductHeader.tsx` - Agregar props y lógica
3. ✅ `src/components/ui/FavoriteButton.tsx` - Crear componente reutilizable
4. ✅ `src/components/ui/ProductMobileActions.tsx` - Agregar botón mobile
5. ✅ `src/app/favoritos/page.tsx` - Crear página de favoritos
6. ✅ `src/components/ui/FavoritesIcon.tsx` - Crear icono con badge
7. ✅ `src/components/ui/MercadoLibreHeader.tsx` - Integrar icono

---

## Características Implementadas

- ✅ Agregar/quitar favoritos con un clic
- ✅ Persistencia en localStorage
- ✅ Indicador visual (corazón lleno/vacío)
- ✅ Badge con contador en header
- ✅ Página dedicada de favoritos
- ✅ Funciona en desktop y mobile
- ✅ Accesibilidad (aria-labels)
- ✅ Transiciones suaves

¡Éxito con la implementación! 🎉
