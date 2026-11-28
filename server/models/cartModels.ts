import type { QueryClient } from '../types/dbTypes';
import type { CartItemRow } from '../types/modelTypes';

export async function reserveForCart(client: QueryClient, userId: number, productId: number, quantity: number) {
  const result = await client.query<{ availableQuantity: number; cartQuantity: number }>(
    `WITH reserved AS (
       UPDATE products SET quantity = quantity - $3
       WHERE id = $2 AND quantity >= $3
       RETURNING id, quantity
     ), added AS (
       INSERT INTO cart (user_id, product_id, quantity)
       SELECT $1, id, $3 FROM reserved
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = cart.quantity + EXCLUDED.quantity
       RETURNING quantity
     )
     SELECT reserved.quantity AS "availableQuantity", added.quantity AS "cartQuantity"
     FROM reserved CROSS JOIN added`,
    [userId, productId, quantity],
  );
  return result.rows[0];
}

export async function releaseFromCart(client: QueryClient, userId: number, productId: number) {
  const result = await client.query<{ availableQuantity: number }>(
    `WITH locked_product AS (
       SELECT id, quantity FROM products WHERE id = $2 FOR UPDATE
     ), removed AS (
       DELETE FROM cart USING locked_product
       WHERE cart.user_id = $1 AND cart.product_id = locked_product.id
       RETURNING cart.product_id, cart.quantity
     ), restored AS (
       UPDATE products SET quantity = products.quantity + removed.quantity
       FROM removed WHERE products.id = removed.product_id
       RETURNING products.quantity
     )
     SELECT COALESCE(restored.quantity, locked_product.quantity) AS "availableQuantity"
     FROM locked_product LEFT JOIN restored ON true`,
    [userId, productId],
  );
  return result.rows[0];
}

export async function addToCart(
  client: QueryClient,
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
  client: QueryClient,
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
  client: QueryClient,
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
