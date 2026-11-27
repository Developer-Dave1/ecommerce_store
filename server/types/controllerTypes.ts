import type { ProductUpdate } from '../../sharedTypes/productTypes';
import type { Review } from '../../sharedTypes/reviewTypes';
import type { LoginIdentity } from '../../sharedTypes/userTypes';

export type ProductParams = { product_id: string };
export type ProductCategoryParams = { product_type: string };
export type ProductIdInput = { product_id?: unknown };
export type UnvalidatedProductUpdate = Partial<Record<keyof ProductUpdate, unknown>>;
export type AddToCartInput = ProductIdInput & { quantity?: unknown };
export type ReviewInput = ProductIdInput & {
  comment: NonNullable<Review['comment']>;
};
export type Credentials = Pick<LoginIdentity, 'username'> & { password: string };
