import { useMemo } from "react";
import { Product } from "@/types/product";
import productsData from "@/data/products.json";

interface UseProductNavigationResult {
  previousProduct: {
    id: string;
    title: string;
    thumbnail: string;
  } | null;
  nextProduct: {
    id: string;
    title: string;
    thumbnail: string;
  } | null;
}

export const useProductNavigation = (currentProductId: string): UseProductNavigationResult => {
  const products = productsData as Product[];

  const { previousProduct, nextProduct } = useMemo(() => {
    const currentIndex = products.findIndex((p) => p.id === currentProductId);

    if (currentIndex === -1) {
      return { previousProduct: null, nextProduct: null };
    }

    const previous = currentIndex > 0 ? products[currentIndex - 1] : null;
    const next = currentIndex < products.length - 1 ? products[currentIndex + 1] : null;

    return {
      previousProduct: previous
        ? {
            id: previous.id,
            title: previous.title,
            thumbnail: previous.images[0] || "",
          }
        : null,
      nextProduct: next
        ? {
            id: next.id,
            title: next.title,
            thumbnail: next.images[0] || "",
          }
        : null,
    };
  }, [currentProductId, products]);

  return { previousProduct, nextProduct };
};
