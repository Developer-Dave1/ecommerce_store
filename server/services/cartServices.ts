import type { Client } from 'pg';
import * as CartModels from '../models/cartModels';
import * as ProductModels from '../models/productModels';
import type { CartItemRow } from '../types/cartTypes';

export async function addToCart(
  client: Pick<Client, 'query'>,
  user_id: CartItemRow['user_id'],
  product_id: CartItemRow['product_id'],
  quantity: CartItemRow['quantity']
): Promise<void> {
  try {
    const product = await ProductModels.getProductByID(client, product_id);
    if (!product) {
      throw new Error(`Product with ID ${product_id} does not exist.`);
    }

    if (product.quantity < 1) {
      throw new Error(`Product ${product.product_name} is out of stock.`);
    }

    await CartModels.addToCart(client, user_id, product_id, quantity);
    await ProductModels.changeQuantity(client, product_id, product.quantity - quantity);
  } catch (error) {
    console.error('There was an error adding item to cart using service module.');
    console.error(error instanceof Error ? `${error.name} - ${error.message}` : error);
    throw error;
  }
}

export async function allCartItems(
  client: Pick<Client, 'query'>,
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
  client: Pick<Client, 'query'>,
  user_id: CartItemRow['user_id'],
  product_id: CartItemRow['product_id']
): Promise<void> {
  try {
    const product = await ProductModels.getProductByID(client, product_id);
    if (!product) {
      throw new Error(`Product with ID ${product_id} does not exist.`);
    }

    const currentCartQuantityQuery = await client.query<Pick<CartItemRow, 'quantity'>>(
      'SELECT quantity FROM cart WHERE user_id = $1 AND product_id = $2',
      [user_id, product_id]
    );

    if (currentCartQuantityQuery.rowCount === 0) {
      console.warn(`No such product in cart for user ${user_id}. Nothing to delete.`);
      return;
    }

    const currentCartQuantity = currentCartQuantityQuery.rows[0].quantity;

    await CartModels.deleteFromCart(client, user_id, product_id);

    const updatedProductQuantity = product.quantity + currentCartQuantity;
    await ProductModels.changeQuantity(client, product_id, updatedProductQuantity);

    console.log(`Deleted product ID ${product_id} from user ${user_id}'s cart and restored stock.`);
  } catch (error) {
    console.error(`There was an error deleting the item in your cart.`);
    console.error(error instanceof Error ? `${error.name} - ${error.message}` : error);
    throw error;
  }
}

export async function changeQuantity(
  client: Pick<Client, 'query'>,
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
