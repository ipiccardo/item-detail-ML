/**
 * Interfaz que define un item del carrito
 */
export interface CartItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  image: string;
  selectedColor?: string;
  selectedStorage?: string;
  stock: number;
}
