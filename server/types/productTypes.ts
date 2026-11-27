import type { Product } from "../../sharedTypes/productTypes";

export type { Product, ProductUpdate } from "../../sharedTypes/productTypes";

export type ProductRow = Omit<Product, "image_url"> & {
  image_url: string | null;
};
