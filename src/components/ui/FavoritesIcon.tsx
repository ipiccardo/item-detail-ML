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
