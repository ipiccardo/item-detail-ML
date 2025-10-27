# 🎯 Guía Completa: Navegación Entre Productos Relacionados

## 📋 Tabla de Contenidos

1. [Introducción](#introducción)
2. [Paso 1: Estructura de la Aplicación](#paso-1-estructura-de-la-aplicación)
3. [Paso 2: Configurar el Sistema de Rutas](#paso-2-configurar-el-sistema-de-rutas)
4. [Paso 3: Crear la Página de Detalle del Producto](#paso-3-crear-la-página-de-detalle-del-producto)
5. [Paso 4: Implementar Navegación en Componente de Productos Relacionados](#paso-4-implementar-navegación-en-componente-de-productos-relacionados)
6. [Paso 5: Flujo Completo de Navegación](#paso-5-flujo-completo-de-navegación)
7. [Conceptos Clave](#conceptos-clave)
8. [Troubleshooting](#troubleshooting)

---

## Introducción

Esta guía explica paso a paso cómo implementar la navegación entre productos relacionados en una aplicación Next.js, permitiendo a los usuarios hacer clic en productos relacionados y navegar a sus páginas de detalle.

### ¿Qué aprenderás?

- ✅ Cómo configurar rutas dinámicas en Next.js
- ✅ Cómo usar `useRouter` para navegación programática
- ✅ Cómo pasar datos entre páginas
- ✅ Cómo implementar navegación en componentes de lista

---

## Paso 1: Estructura de la Aplicación

### 1.1. Estructura de Carpetas

```
src/
├── app/
│   ├── productos/
│   │   └── [id]/
│   │       └── page.tsx          # Página dinámica de detalle
│   └── page.tsx                  # Página de inicio (redirección)
├── components/
│   └── ui/
│       └── RelatedProducts.tsx   # Componente de productos relacionados
└── types/
    └── product.ts                # Tipos TypeScript
```

### 1.2. Tipo de Producto

**Archivo:** `src/types/product.ts`

```typescript
export interface Product {
  id: string;
  title: string;
  description: string;
  price: {
    amount: number;
    currency: string;
  };
  images: string[];
  stock: number;
  rating: {
    average: number;
    totalReviews: number;
  };
  seller: {
    name: string;
    sales: number;
    reputation: number;
    location: string;
  };
  // ... otros campos
}
```

---

## Paso 2: Configurar el Sistema de Rutas

### 2.1. Crear Ruta Dinámica en Next.js

**Archivo:** `src/app/productos/[id]/page.tsx`

Next.js usa la convención `[id]` para crear rutas dinámicas. Esto significa que cualquier URL que coincida con el patrón `/productos/[algo]` será manejada por esta página.

**Ejemplo de URLs:**

- `/productos/MLA50303499` ✅
- `/productos/MLA12345678` ✅
- `/productos/abc123` ✅

### 2.2. Obtener el Parámetro de la Ruta

```typescript
"use client";

import { useParams } from "next/navigation";

export default function ProductPage() {
  // useParams() nos da acceso a los parámetros dinámicos de la URL
  const params = useParams();
  const productId = params?.id as string;

  // productId será el valor en la URL
  // Ejemplo: /productos/MLA50303499 → productId = "MLA50303499"

  console.log("Product ID:", productId);

  // ... resto del código
}
```

**Explicación:**

1. **`useParams()`**: Hook de Next.js que devuelve un objeto con todos los parámetros dinámicos de la URL
2. **`params?.id`**: Accede al parámetro `id` de la ruta (el nombre viene del nombre de la carpeta `[id]`)
3. **`as string`**: Type assertion para TypeScript (le decimos que sabemos que será un string)

---

## Paso 3: Crear la Página de Detalle del Producto

### 3.1. Estructura Completa de la Página

**Archivo:** `src/app/productos/[id]/page.tsx`

```typescript
"use client";

import { JSX, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Product } from "@/types/product";
import ProductDetail from "@/components/ProductDetail";
import LoadingSpinner from "@/components/LoadingSpinner";
import ErrorBoundary from "@/components/ErrorBoundary";
import { MercadoLibreHeader } from "@/components/ui/MercadoLibreHeader";
import { Footer } from "@/components/ui/Footer";
import { footerData } from "@/data/footerData";

export default function ProductPage(): JSX.Element {
  // 1. Obtener el ID del producto de la URL
  const params = useParams();
  const productId = params?.id as string;

  // 2. Estados para manejar el producto, carga y errores
  const [product, setProduct] = useState<Product | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // 3. Effect para cargar el producto cuando cambia el ID
  useEffect(() => {
    const fetchProduct = async (): Promise<void> => {
      try {
        setIsLoading(true);

        // Hacer request a la API con el ID del producto
        const response = await fetch(`/api/products/${productId}`);

        if (!response.ok) {
          throw new Error("Error al cargar el producto");
        }

        const data = await response.json();
        setProduct(data);
      } catch (err) {
        setError(err instanceof Error ? err : new Error("Error desconocido"));
      } finally {
        setIsLoading(false);
      }
    };

    // Solo hacer fetch si tenemos un productId
    if (productId) {
      fetchProduct();
    }
  }, [productId]); // Se ejecuta cada vez que productId cambia

  // 4. Estado de carga
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <MercadoLibreHeader />
        <main className="flex-1">
          <LoadingSpinner />
        </main>
        <Footer data={footerData} />
      </div>
    );
  }

  // 5. Estado de error
  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col">
        <MercadoLibreHeader />
        <main className="flex-1">
          <ErrorBoundary error={new Error(error.message)} reset={() => window.location.reload()} />
        </main>
        <Footer data={footerData} />
      </div>
    );
  }

  // 6. Renderizado exitoso
  return (
    <div className="min-h-screen flex flex-col">
      <MercadoLibreHeader />
      <main className="flex-1">
        <ProductDetail product={product} />
      </main>
      <Footer data={footerData} />
    </div>
  );
}
```

### 3.2. Flujo de la Página

```
┌─────────────────────────────────────────────────┐
│ Usuario ingresa a /productos/MLA50303499        │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│ useParams() extrae "MLA50303499"               │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│ useEffect detecta cambio en productId           │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│ fetchProduct() hace request a API              │
│ GET /api/products/MLA50303499                   │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│ setProduct(data) actualiza el estado           │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│ ProductDetail renderiza el producto            │
└─────────────────────────────────────────────────┘
```

---

## Paso 4: Implementar Navegación en Componente de Productos Relacionados

### 4.1. Componente de Productos Relacionados

**Archivo:** `src/components/ui/RelatedProducts.tsx`

```typescript
"use client";

import { useRouter } from "next/navigation";
import { Product } from "@/types/product";

interface RelatedProductsProps {
  products: Product[];
  title?: string;
}

export const RelatedProducts = ({ products, title = "Productos relacionados" }: RelatedProductsProps) => {
  // 1. Obtener el router de Next.js
  const router = useRouter();

  // 2. Función para manejar el clic en un producto
  const handleProductClick = (productId: string): void => {
    // Navegar a la nueva página usando el router
    router.push(`/productos/${productId}`);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">{title}</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {products.map((product) => (
          <div
            key={product.id}
            // Agregar event handler al contenedor
            onClick={() => handleProductClick(product.id)}
            // Estilos para indicar que es clickeable
            className="border rounded-lg p-4 cursor-pointer hover:shadow-lg transition-shadow"
          >
            <img src={product.images[0]} alt={product.title} className="w-full h-48 object-cover rounded" />
            <h3 className="mt-2 font-semibold">{product.title}</h3>
            <p className="text-xl font-bold mt-2">${product.price.amount.toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
```

### 4.2. Explicación Detallada

#### A. Hook `useRouter`

```typescript
const router = useRouter();
```

- **Propósito**: Nos da acceso al objeto router de Next.js
- **Uso**: Permite navegación programática (cambiar de página sin un `<a>` tag)
- **Ventaja**: Navegación del lado del cliente (más rápida, no recarga la página)

#### B. Función de Manejo de Clic

```typescript
const handleProductClick = (productId: string): void => {
  router.push(`/productos/${productId}`);
};
```

- **¿Qué hace?**: Cuando el usuario hace clic en un producto, navega a su página de detalle
- **`router.push()`**: Método para navegar a una nueva ruta
- **Template string**: Construye la URL dinámicamente con el ID del producto

#### C. Event Handler

```typescript
onClick={() => handleProductClick(product.id)}
```

- **`onClick`**: Event handler de React para detectar clics
- **Arrow function**: Pasa `product.id` a la función
- **Resultado**: Cualquier clic en el div navega al detalle del producto

---

## Paso 5: Flujo Completo de Navegación

### 5.1. Secuencia de Eventos

```
┌─────────────────────────────────────────────────────────────┐
│ USUARIO HACE CLIC EN PRODUCTO RELACIONADO                   │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ onClick={() => handleProductClick(product.id)}              │
│ product.id = "MLA12345678"                                  │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ router.push("/productos/MLA12345678")                       │
│ - Actualiza la URL del navegador                           │
│ - No recarga la página completa                            │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ Next.js detecta cambio en la URL                           │
│ Nueva ruta: /productos/[id] con id="MLA12345678"           │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ ProductPage se monta con nuevo productId                   │
│ useParams() extrae "MLA12345678"                           │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ useEffect se dispara porque productId cambió                │
│ fetchProduct() hace request a API                          │
│ GET /api/products/MLA12345678                              │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ ProductDetail renderiza el nuevo producto                  │
│ Usuario ve el detalle del producto relacionado             │
└─────────────────────────────────────────────────────────────┘
```

### 5.2. Ventajas de Esta Implementación

- ✅ **Navegación instantánea**: No recarga la página completa
- ✅ **URL limpia**: `/productos/MLA12345678` es SEO-friendly
- ✅ **Manejo de estados**: Loading y error states integrados
- ✅ **Type-safe**: TypeScript previene errores
- ✅ **Reutilizable**: Cualquier producto funciona automáticamente

---

## Conceptos Clave

### 1. Rutas Dinámicas en Next.js

```
app/
└── productos/
    └── [id]/        ← Los corchetes crean una ruta dinámica
        └── page.tsx
```

- **`[id]`**: Parámetro dinámico accesible con `useParams().id`
- **Múltiples parámetros**: `[category]/[id]` → `/productos/electronics/123`

### 2. Programmatic Navigation vs Link

#### Programmatic Navigation (router.push)

```typescript
// Ocultar/abrir, después navegar
const handleClick = () => {
  setIsOpen(false);
  router.push("/nueva-pagina");
};
```

#### Link (Componente)

```typescript
import Link from "next/link";

<Link href="/nueva-pagina">Ir a nueva página</Link>;
```

### 3. useParams() Hook

```typescript
// URL: /productos/MLA12345678
const params = useParams();
console.log(params.id); // "MLA12345678"

// URL: /productos/electronics/MLA12345678
console.log(params.category); // "electronics"
console.log(params.id); // "MLA12345678"
```

### 4. useEffect con Dependencias

```typescript
useEffect(() => {
  // Este código se ejecuta cuando productId cambia
  fetchProduct();
}, [productId]); // Dependencia: productId
```

**Regla de oro**: Incluye TODAS las variables que usas dentro del effect en el array de dependencias.

---

## Troubleshooting

### ❌ Problema: No navega al hacer clic

**Síntomas**: El clic no hace nada, la URL no cambia

**Soluciones**:

1. **Verificar que el componente tenga `"use client"`**

   ```typescript
   "use client"; // ✅ Agregar al inicio del archivo
   ```

2. **Verificar que onClick esté correctamente conectado**

   ```typescript
   // ❌ INCORRECTO
   onClick={handleProductClick}

   // ✅ CORRECTO
   onClick={() => handleProductClick(product.id)}
   ```

3. **Verificar que router esté importado correctamente**
   ```typescript
   import { useRouter } from "next/navigation"; // ✅ Correcto
   // import { useRouter } from "next/router"; // ❌ Incorrecto (Pages Router)
   ```

### ❌ Problema: Recarga toda la página

**Síntomas**: La página hace un refresh completo al navegar

**Solución**: Usar `router.push()` en lugar de `<a href>`

```typescript
// ❌ INCORRECTO - Recarga la página
<a href={`/productos/${productId}`}>Ver producto</a>

// ✅ CORRECTO - Navegación del lado del cliente
<div onClick={() => router.push(`/productos/${productId}`)}>
  Ver producto
</div>
```

### ❌ Problema: ProductId es undefined

**Síntomas**: El productId llega como `undefined`

**Soluciones**:

1. **Verificar la ruta en el navegador**

   ```
   ✅ Correcto: /productos/MLA12345678
   ❌ Incorrecto: /producto/MLA12345678 (falta la 's')
   ```

2. **Agregar optional chaining**

   ```typescript
   const productId = params?.id as string; // ✅ Seguro
   const productId = params.id as string; // ❌ Puede fallar
   ```

3. **Verificar la estructura de carpetas**
   ```
   app/
   └── productos/
       └── [id]/     ← El nombre debe coincidir
           └── page.tsx
   ```

### ❌ Problema: No muestra el producto correcto

**Síntomas**: Siempre muestra el mismo producto o ningún producto

**Causa**: El useEffect no se está disparando cuando cambia el productId

**Solución**: Verificar las dependencias del useEffect

```typescript
useEffect(() => {
  fetchProduct();
}, [productId]); // ✅ Debe incluir productId
```

---

## 🎉 Resumen

Has aprendido a implementar navegación entre productos relacionados en Next.js:

1. ✅ **Rutas dinámicas** usando `[id]`
2. ✅ **useParams** para obtener parámetros de la URL
3. ✅ **useRouter** para navegación programática
4. ✅ **useEffect** para cargar datos cuando cambia el ID
5. ✅ **Manejo de estados** (loading, error, success)

### Para tu Demo

**Puntos clave a mencionar**:

1. "Usamos rutas dinámicas de Next.js para manejar cualquier ID de producto"
2. "La navegación es del lado del cliente, sin recargar la página"
3. "Implementamos manejo de estados para loading y errores"
4. "TypeScript nos ayuda a prevenir errores en tiempo de desarrollo"

### Código de Ejemplo Rápido

```typescript
// 1. En el componente de lista
const router = useRouter();
const handleClick = (id: string) => router.push(`/productos/${id}`);

// 2. En la página de detalle
const params = useParams();
const productId = params?.id;
```

---

## 🚀 Próximos Pasos Sugeridos

1. Agregar animaciones de transición entre productos
2. Implementar historial de navegación (botón "atrás")
3. Agregar breadcrumbs
4. Implementar pre-carga de productos relacionados
5. Agregar analytics para tracking de clics

¡Éxito en tu demo! 🎉
