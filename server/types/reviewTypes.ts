import type { Product } from "./productTypes";

import type { Review } from "../../sharedTypes/reviewTypes";

export type ReviewRow = Omit<Review, "created_at"> & {
  created_at: Date | null;
};

interface ProductReviewsProps {
  product: Product;
  reviews: Review[];
}

interface ReviewFormProps {
  productId: number;
  onReviewSubmitted: () => void;
}

export type { Review } from "../../sharedTypes/reviewTypes";
export type { ProductReviewsProps, ReviewFormProps };

