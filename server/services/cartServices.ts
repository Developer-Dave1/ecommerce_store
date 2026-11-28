import type { QueryClient } from '../types/dbTypes';
import * as CartModels from '../models/cartModels';
import * as ProductModels from '../models/productModels';
import type { CartItemRow } from '../types/modelTypes';

export class CartMutationError extends Error {
  constructor(message: string, readonly status: 400 | 404) {
    super(message);
  }
}

export async function addToCart(
  client: QueryClient,
  user_id: CartItemRow['user_id'],
  product_id: CartItemRow['product_id'],
  quantity: CartItemRow['quantity']
) {
  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    throw new CartMutationError('Quantity must be a positive integer.', 400);
  }

  const result = await CartModels.reserveForCart(client, user_id, product_id, quantity);
  if (result) return result;

  const product = await ProductModels.getProductByID(client, product_id);
  if (!product) {
    throw new CartMutationError(`Product with ID ${product_id} does not exist.`, 404);
  }
  throw new CartMutationError(`Product ${product.product_name} is out of stock.`, 400);
}

export async function allCartItems(
  client: QueryClient,
  user_id: CartItemRow['user_id']
): Promise<CartItemRow[]> {
  try {
    return await CartModels.allCartItems(client, user_id);
  } catch (error) {
    console.error('There was an error retrieving products in the cart using cart services.');
    console.error(error instanceof Error ? `${error.name} - ${error.message}` : error);
    throw error;
  }
}

export async function deleteFromCart(
  client: QueryClient,
  user_id: CartItemRow['user_id'],
  product_id: CartItemRow['product_id']
) {
  const result = await CartModels.releaseFromCart(client, user_id, product_id);
  if (!result) {
    throw new CartMutationError(`Product with ID ${product_id} does not exist.`, 404);
  }
  return result;
}

export async function changeQuantity(
  client: QueryClient,
  user_id: CartItemRow['user_id'],
  product_id: CartItemRow['product_id'],
  newQuantity: CartItemRow['quantity']
): Promise<CartItemRow['quantity']> {
  let productName: CartItemRow['product_name'] | null = '';
  try {
    const availableStock = await ProductModels.amountInStock(client, product_id);
    if (availableStock === null) {
      throw new Error(`Product with ID ${product_id} does not exist.`);
    }

    productName = await ProductModels.getProductName(client, product_id);

    if (newQuantity > availableStock) {
      throw new Error(`Cannot set quantity to ${newQuantity}. Only ${availableStock} available in stock.`);
    }

    await client.query(
      'UPDATE cart SET quantity = $1 WHERE user_id = $2 AND product_id = $3',
      [newQuantity, user_id, product_id]
    );

    console.log(`Cart updated: product ${productName} quantity set to ${newQuantity} for user ${user_id}.`);

    return newQuantity;
  } catch (error) {
    console.log(`Cart error: cannot update cart quantity for product ${productName}.`);
    throw error;
  }
}
