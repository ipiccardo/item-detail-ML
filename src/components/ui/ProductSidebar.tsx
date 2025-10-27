import { JSX } from "react";
import { SellerInfoCard } from "./SellerInfoCard";
import { MercadoLibreStoreCard } from "./MercadoLibreStoreCard";
import { PaymentMethodsCard } from "./PaymentMethodsCard";
import { ProductChat } from "./ProductChat";
import type { Product } from "@/types/product";

interface ProductSidebarProps {
  seller: Product["seller"];
  shipping: Product["shipping"];
  stock: number;
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
  onBuyNow: () => void;
  onAddToCart: () => void;
  product: Product;
  isInCompare?: boolean;
  canAddMore?: boolean;
  onToggleCompare?: () => void;
}

export const ProductSidebar = ({
  seller,
  shipping,
  stock,
  quantity,
  onIncrement,
  onDecrement,
  onBuyNow,
  onAddToCart,
  product,
  isInCompare = false,
  canAddMore = true,
  onToggleCompare,
}: ProductSidebarProps): JSX.Element => {
  return (
    <div className="hidden lg:flex lg:w-[309px] lg:flex-shrink-0 lg:absolute lg:right-6 flex-col gap-6">
      <SellerInfoCard
        seller={seller}
        shipping={shipping}
        stock={stock}
        quantity={quantity}
        onIncrement={onIncrement}
        onDecrement={onDecrement}
        onBuyNow={onBuyNow}
        onAddToCart={onAddToCart}
        isInCompare={isInCompare}
        canAddMore={canAddMore}
        onToggleCompare={onToggleCompare}
      />

      <MercadoLibreStoreCard />

      <PaymentMethodsCard />

      <ProductChat product={product} />
    </div>
  );
};
