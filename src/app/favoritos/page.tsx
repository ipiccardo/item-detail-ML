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
