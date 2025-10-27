"use client";

import { useState, useEffect, JSX } from "react";
import { GitCompare } from "lucide-react";
import Link from "next/link";
import { useCompareStore } from "@/store/compareStore";

export function CompareIcon(): JSX.Element {
  const products = useCompareStore((state) => state.products);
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
