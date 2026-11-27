export type { Review } from "../../../sharedTypes/reviewTypes";

interface ProductReviewsProps {
  username: string;
  productId: number;
}

interface ReviewFormProps {
  username: string;
  productId: number;
  onReviewSubmitted: () => void;
}

export type { ProductReviewsProps, ReviewFormProps };
