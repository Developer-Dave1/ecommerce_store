import type { Product } from "../products/productTypes";

type CartMutation = {
  message: string;
  availableQuantity: number;
  cartQuantity: number;
};

async function getCartProducts(catalog: Product[]) {
  const response = await fetch("/api/cart");
  if (!response.ok) throw new Error("Unable to load your saved cart.");

  const { items }: { items: { product_id: number; quantity: number }[] } = await response.json();
  const productsById = new Map(catalog.map(product => [product.id, product]));
  return items.flatMap(({ product_id, quantity }) => {
    const product = productsById.get(product_id);
    return product ? Array.from({ length: quantity }, () => product) : [];
  });
}

async function updateCart(action: "add" | "remove", productId: number): Promise<CartMutation> {
  const response = await fetch(`/api/cart/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ product_id: productId, ...(action === "add" ? { quantity: 1 } : {}) }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.error ?? error?.message ?? "Unable to update your cart.");
  }
  return response.json();
}

export { getCartProducts, updateCart };
