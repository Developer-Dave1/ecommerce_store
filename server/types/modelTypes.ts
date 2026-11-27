import type { Product } from '../../sharedTypes/productTypes';
import type { Review } from '../../sharedTypes/reviewTypes';
import type { LoginIdentity } from '../../sharedTypes/userTypes';

export type ProductRow = Omit<Product, 'image_url'> & {
  image_url: string | null;
};

export type CartItemRow = Pick<Product, 'product_name' | 'price' | 'quantity'> & {
  id: number;
  user_id: UserRow['id'];
  product_id: Product['id'];
};

export type ReviewRow = Omit<Review, 'created_at'> & {
  created_at: Date | null;
};

export type UserRow = Pick<LoginIdentity, 'username'> & {
  id: number;
  password: string;
  is_admin: LoginIdentity['isAdmin'];
};
