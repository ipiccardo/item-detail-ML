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
    "flex items-center justify-center gap-2 transition-all hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-lg";

  const iconClasses = isInCompare ? "fill-current" : "";

  const getButtonText = () => {
    if (isInCompare) return "En comparar";
    if (!canAddMore) return "Límite alcanzado (3/3)";
    return "Comparar";
  };

  const getColorClasses = () => {
    if (isInCompare) {
      return "text-blue-600 bg-blue-50 border border-blue-200";
    }
    if (!canAddMore) {
      return "text-gray-400 bg-gray-50 border border-gray-200 cursor-not-allowed";
    }
    return "text-gray-600 bg-white border border-gray-200 hover:bg-gray-50";
  };

  const colorClasses = getColorClasses();

  if (variant === "icon") {
    return (
      <button
        onClick={onToggle}
        disabled={!canAddMore && !isInCompare}
        className={`${baseClasses} ${colorClasses} ${className} p-2`}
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
      className={`${baseClasses} ${colorClasses} ${className} py-2 px-3 w-full max-w-xs`}
      aria-label={getButtonText()}
    >
      <GitCompare className={`w-5 h-5 ${iconClasses}`} />
      <span className="font-medium text-sm">{getButtonText()}</span>
    </button>
  );
};
