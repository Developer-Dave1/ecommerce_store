export interface Review {
  id: number;
  product_id: number | null;
  user_id: number | null;
  comment: string | null;
  created_at: string | null;
  username: string | null;
}
