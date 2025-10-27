import { useCallback } from "react";
import { useCartStore } from "@/store/cartStore";
import { Product } from "@/types/product";

interface ProductActionsParams {
  product: Product;
  quantity: number;
  selectedVariants?: {
    color?: string;
    storage?: string;
  };
}

interface ProductActions {
  handleBuyNow: () => void;
  handleAddToCart: () => void;
}

export const useProductActions = ({ product, quantity, selectedVariants }: ProductActionsParams): ProductActions => {
  // Obtener la función addToCart del store de Zustand
  const addToCart = useCartStore((state) => state.addToCart);

  const handleBuyNow = useCallback((): void => {
    // TODO: Implementar lógica de compra directa
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id, quantity]);

  const handleAddToCart = useCallback((): void => {
    const itemToAdd = {
      productId: product.id,
      title: product.title,
      price: product.price.amount,
      image: product.images[0],
      selectedColor: selectedVariants?.color,
      selectedStorage: selectedVariants?.storage,
      stock: product.stock,
    };

    addToCart(itemToAdd);
  }, [product, addToCart, selectedVariants, quantity]);

  return {
    handleBuyNow,
    handleAddToCart,
  };
};
