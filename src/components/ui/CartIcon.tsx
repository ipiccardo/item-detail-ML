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
