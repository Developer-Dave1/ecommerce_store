import type { Client } from 'pg';
import type { CartItemRow } from '../types/cartTypes';

export async function addToCart(
  client: Pick<Client, 'query'>,
  user_id: number,
  product_id: CartItemRow['product_id'],
  quantityToAdd: CartItemRow['quantity']
): Promise<void> {
  try {
    const updateResult = await client.query(
      'UPDATE cart SET quantity = quantity + $1 WHERE user_id = $2 AND product_id = $3',
      [quantityToAdd, user_id, product_id]
    );

    if (updateResult.rowCount === 0) {
      await client.query(
        'INSERT INTO cart (user_id, product_id, quantity) VALUES ($1, $2, $3)',
        [user_id, product_id, quantityToAdd]
      );
    }

    console.log(`Added ${quantityToAdd} of product ${product_id} to cart for user ${user_id}`);
  } catch (error) {
    console.error('Cart error: could not add to cart.');
    console.error(error instanceof Error ? `${error.name} - ${error.message}` : error);
    throw error;
  }
}

export async function deleteFromCart(
  client: Pick<Client, 'query'>,
  user_id: number,
  product_id: CartItemRow['product_id']
): Promise<void> {
  try {
    const shopperId = user_id || 1;
    const queryString = 'DELETE FROM cart WHERE user_id = $1 AND product_id = $2';
    await client.query(queryString, [shopperId, product_id]);
    console.log('Item deleted from cart.');
  } catch (error) {
    const detail = error instanceof Error ? `${error.name} - ${error.message}` : String(error);
    console.error(`Cart error, item not deleted: ${detail}`);
    throw error;
  }
}

export async function allCartItems(
  client: Pick<Client, 'query'>,
  user_id: number
): Promise<CartItemRow[]> {
  try {
    const queryString = `
      SELECT cart.*, products.product_name, products.price
      FROM cart
      JOIN products ON cart.product_id = products.id
      WHERE cart.user_id = $1
      ORDER BY products.product_name ASC;
    `;
    const result = await client.query<CartItemRow>(queryString, [user_id]);

    if (result.rowCount === 0) {
      return [];
    }

    const productNames = result.rows.map(product => product.product_name).join(', ');
    console.log(`The following products are in the cart: ${productNames}`);

    return result.rows;
  } catch (error) {
    const detail = error instanceof Error ? `${error.name} : ${error.message}` : String(error);
    console.error(`Cart error: Could not retrieve products in cart. ${detail}`);
    throw error;
  }
}
