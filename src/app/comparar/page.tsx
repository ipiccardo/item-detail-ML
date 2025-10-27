"use client";

import { useCompareStore } from "@/store/compareStore";
import { CompareProducts } from "@/components/ui/CompareProducts";
import { MercadoLibreHeader } from "@/components/ui/MercadoLibreHeader";
import { Footer } from "@/components/ui/Footer";
import { footerData } from "@/data/footerData";
import { GitCompare } from "lucide-react";
import Link from "next/link";

export default function ComparePage() {
  const products = useCompareStore((state) => state.products);
  const removeFromCompare = useCompareStore((state) => state.removeFromCompare);
  const clearCompare = useCompareStore((state) => state.clearCompare);

  if (products.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <MercadoLibreHeader />
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
          <div className="text-center py-16">
            <GitCompare className="w-20 h-20 mx-auto text-gray-300 mb-4" />
            <h1 className="text-3xl font-bold mb-2">No tienes productos para comparar</h1>
            <p className="text-gray-600 mb-6">Agrega hasta 3 productos para compararlos lado a lado</p>
            <Link
              href="/productos/MLA50303499"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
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
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Comparar Productos ({products.length})</h1>
          {products.length > 0 && (
            <button onClick={clearCompare} className="text-sm text-blue-600 hover:text-blue-800 underline">
              Limpiar todo
            </button>
          )}
        </div>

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
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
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
