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
    "flex items-center justify-center gap-2 transition-all hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 rounded-lg";

  const iconClasses = isFavorite ? "fill-current" : "";

  if (variant === "icon") {
    const colorClasses = isFavorite ? "text-red-600 bg-red-50" : "text-gray-600 hover:bg-gray-100";
    return (
      <button
        onClick={onToggle}
        className={`${baseClasses} ${colorClasses} ${className} p-2`}
        aria-label={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
      >
        <Heart className={`w-5 h-5 ${iconClasses}`} />
      </button>
    );
  }

  // Variant "full" con mejor styling para mobile
  const colorClasses = isFavorite
    ? "text-red-600 bg-red-50 border border-red-200"
    : "text-blue-600 bg-white border border-blue-200 hover:bg-blue-50";

  return (
    <button
      onClick={onToggle}
      className={`${baseClasses} ${colorClasses} ${className} py-2 px-3 w-full max-w-xs`}
      aria-label={isFavorite ? "Quitar de favoritos" : "Agregar a favoritos"}
    >
      <Heart className={`w-5 h-5 ${iconClasses}`} />
      <span className="font-medium text-sm">{isFavorite ? "En favoritos" : "Agregar a favoritos"}</span>
    </button>
  );
};
