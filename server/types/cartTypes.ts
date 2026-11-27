import type { Product } from "./productTypes";

export type CartItemRow = Pick<Product, "product_name" | "price" | "quantity"> & {
  id: number;
  user_id: number;
  product_id: Product["id"];
};
