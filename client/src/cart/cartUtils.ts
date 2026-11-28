import type { Dispatch, SetStateAction } from "react";
import type { Product } from "../products/productTypes";

async function getCartProducts(catalog: Product[]) {
  const response = await fetch("/api/cart");
  if (!response.ok) throw new Error("Unable to load your saved cart.");

  const { items }: { items: { product_id: number; quantity: number }[] } = await response.json();
  const productsById = new Map(catalog.map(product => [product.id, product]));
  const savedProducts = items.flatMap(({ product_id, quantity }) => {
    const product = productsById.get(product_id);
    return product ? Array.from({ length: quantity }, () => product) : [];
  });
  const savedQuantities = Object.fromEntries(items.map(item => [item.product_id, item.quantity]));

  return { savedProducts, savedQuantities };
}

function addToCart(
  product: Product,
  maxQuantityInCart: number,
  setCartProducts: Dispatch<SetStateAction<Product[]>>
) {
  setCartProducts((currentCart) => {
    const quantityInCart = currentCart.filter(item => item.id === product.id).length;
    if (quantityInCart >= maxQuantityInCart) return currentCart;
    return [...currentCart, product];
  });
}

function removeCartItemById<T extends { id: number }>(
  products: T[],
  productId: number
): T[] {
  return products.filter(product => product.id !== productId);
}

export { addToCart, getCartProducts, removeCartItemById };
