import { getCartProducts } from "./cart/cartUtils";
import type { Product } from "./products/productTypes";

export const LOGOUT_FEEDBACK_KEY = "essentials:logout-success";

export async function loadStore(getProducts: () => Promise<Product[]>, isAuthenticated: boolean) {
  const catalog = await getProducts();
  if (!isAuthenticated) return null;

  return getCartProducts(catalog);
}
