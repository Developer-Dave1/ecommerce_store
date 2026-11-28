import client from '../lib/client';
import type { Request, Response } from 'express';
import * as CartServices from '../services/cartServices';
import type { AddToCartInput, ProductIdInput } from '../types/controllerTypes';

function describeError(error: unknown): string {
  return error instanceof Error ? `${error.name} - ${error.message}` : String(error);
}

export async function allCartItems(
  req: Request,
  res: Response
): Promise<Response> {
  res.set('Cache-Control', 'no-store');
  const user_id = req.session.user_id;

  if (!user_id) {
    console.warn('You need to successfully login in order to see your cart.');
    return res.status(401).json({ message: 'You need to successfully login in order to see your cart.' });
  }

  try {
    const items = await CartServices.allCartItems(client, user_id);

    let total = 0;
    if (items && items.length > 0) {
      total = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
    }

    return res.status(200).json({
      items,
      total: total.toFixed(2),
    });

  } catch (error) {
    console.error(`Error in controller while fetching cart: ${describeError(error)}`);
    return res.status(500).json({ error: 'Failed to load cart items.' });
  }
}

export async function addToCart(
  req: Request<Record<string, string>, unknown, AddToCartInput>,
  res: Response
): Promise<Response> {
  const user_id = req.session.user_id;
  if (!user_id) return res.status(401).json({ error: 'Please log in.' });

  const product_id = Number(req.body?.product_id ?? req.query.product_id);
  const quantityToAdd = Number(req.body?.quantity ?? req.query.quantity);

  if (!Number.isSafeInteger(product_id) || product_id <= 0 || product_id > 2147483647) {
    return res.status(400).json({ error: 'Invalid product ID.' });
  }

  if (!Number.isSafeInteger(quantityToAdd) || quantityToAdd <= 0 || quantityToAdd > 2147483647) {
    return res.status(400).json({ error: 'Quantity must be greater than zero and equal to or less than the in stock quantity.' });
  }

  try {
    const result = await CartServices.addToCart(client, user_id, product_id, quantityToAdd);
    return res.status(200).json({ message: 'Added to your cart.', ...result });
  } catch (error) {
    if (error instanceof CartServices.CartMutationError) {
      return res.status(error.status).json({ error: error.message });
    }
    console.error(`Error adding item to cart: ${describeError(error)}`);
    return res.status(500).json({ error: 'Unable to add item to cart.' });
  }
}

export async function removeFromCart(
  req: Request<Record<string, string>, unknown, ProductIdInput>,
  res: Response
): Promise<Response> {
  const user_id = req.session.user_id;
  if (!user_id) return res.status(401).json({ error: 'Please log in.' });
  const product_id = Number(req.body?.product_id);

  if (!Number.isSafeInteger(product_id) || product_id <= 0 || product_id > 2147483647) {
    return res.status(400).json({ error: 'Invalid product ID.' });
  }

  try {
    const result = await CartServices.deleteFromCart(client, user_id, product_id);

    const items = await CartServices.allCartItems(client, user_id);
    const total = items ? items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0) : 0;

    return res.status(200).json({
      message: 'Item removed from cart.',
      items,
      total: total.toFixed(2),
      ...result,
      cartQuantity: 0,
    });
  } catch (error) {
    if (error instanceof CartServices.CartMutationError) {
      return res.status(error.status).json({ error: error.message });
    }
    console.error(`Error removing item from cart: ${describeError(error)}`);
    return res.status(500).json({ error: 'Failed to remove item from cart.' });
  }
}
