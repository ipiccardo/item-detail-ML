"use client";

import { useCartStore } from "@/store/cartStore";
import { MercadoLibreHeader } from "@/components/ui/MercadoLibreHeader";
import { Footer } from "@/components/ui/Footer";
import { footerData } from "@/data/footerData";

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const updateQuantity = useCartStore((state) => state.updateQuantity);

  // Calcular totales
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <MercadoLibreHeader />
        <main className="flex-1 flex items-center justify-center p-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">Tu carrito está vacío</h1>
            <p className="text-gray-600 mb-6">Agrega productos para continuar</p>
            <a
              href="/productos/MLA50303499"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
            >
              Ver productos
            </a>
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
        <h1 className="text-3xl font-bold mb-6">Tu carrito ({totalItems} productos)</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Lista de items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={item.productId} className="bg-white p-4 rounded-lg shadow-sm border">
                <div className="flex gap-4">
                  {/* Imagen */}
                  <img src={item.image} alt={item.title} className="w-24 h-24 object-cover rounded" />

                  {/* Info */}
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{item.title}</h3>
                    {item.selectedColor && <p className="text-sm text-gray-600">Color: {item.selectedColor}</p>}
                    {item.selectedStorage && (
                      <p className="text-sm text-gray-600">Almacenamiento: {item.selectedStorage}</p>
                    )}
                    <p className="text-xl font-bold mt-2">${item.price.toLocaleString()}</p>

                    {/* Controles */}
                    <div className="flex items-center gap-4 mt-4">
                      <div className="flex items-center gap-2 border rounded">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="p-2 hover:bg-gray-100"
                        >
                          -
                        </button>
                        <span className="px-3">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="p-2 hover:bg-gray-100"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>

                  {/* Subtotal */}
                  <div className="text-right">
                    <p className="text-xl font-bold">${(item.price * item.quantity).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Resumen */}
          <div className="lg:col-span-1">
            <div className="bg-white border rounded-lg p-6 sticky top-4">
              <h2 className="text-xl font-bold mb-4">Resumen del pedido</h2>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span>Subtotal ({items.length} productos)</span>
                  <span>${total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Envío</span>
                  <span className={total > 10000 ? "text-green-600" : ""}>{total > 10000 ? "GRATIS" : "$1,000"}</span>
                </div>
              </div>

              <div className="border-t pt-4 mb-4">
                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span>${(total + (total > 10000 ? 0 : 1000)).toLocaleString()}</span>
                </div>
              </div>

              {total > 10000 && <p className="text-green-600 text-sm mb-4">¡Envío gratis! 🎉</p>}

              <button className="w-full bg-blue-600 text-white text-center py-3 rounded-lg font-semibold hover:bg-blue-700">
                Continuar con la compra
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer data={footerData} />
    </div>
  );
}
