import type { Product, ProductUpdate } from "../../../sharedTypes/productTypes";
import type { Feedback } from "../layout/layoutTypes";

export type { Product, ProductUpdate } from "../../../sharedTypes/productTypes";

interface AllProductsProps {
  onAddToCartClick: (product: Product) => void;
  products: Product[];
}

interface ProductPageProps {
  inventoryProducts: Product[];
  username: string;
  products: Product[];
  onAddToCartClick: (product: Product) => void;
  onUpdateProduct: (productId: number, values: ProductUpdate) => Promise<void>;
  onFeedback: (feedback: Feedback | null) => void;
  isAdmin: boolean;
}

interface ProductCardProps {
  id: number;
  name: string;
  description: string;
  image: string;
  imageFit?: "contain" | "cover";
  disabled?: boolean;
  onAddToCartClick: () => void;
}

type ProductCardPreviewProps = Pick<
  Product,
  "product_name" | "description" | "image_url"
> & {
  onProductClick: () => void;
} & {
  onAddToCartClick: () => void;
};

interface EditProductProps {
  product: Product;
  onCancel: () => void;
  onFeedback: ProductPageProps["onFeedback"];
  updateProduct: (values: ProductUpdate) => Promise<void>;
}



export {ProductCardProps, ProductCardPreviewProps, ProductPageProps, AllProductsProps, EditProductProps}
