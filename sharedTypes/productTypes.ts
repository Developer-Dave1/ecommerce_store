export interface Product {
  id: number,
  product_name: string,
  price: string,
  quantity: number,
  image_url: string,
  product_type: string,
  description: string
}

export type ProductUpdate = {
  product_name: string;
  price: number;
  quantity: number;
  description: string;
};

export type ProductCatalogPage = {
  products: Product[];
  currentPage: number;
  totalPages: number;
};
