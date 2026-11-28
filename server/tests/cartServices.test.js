jest.setTimeout(20000);

const { createTestClient } = require('./testDatabase');
const CartServices = require('../dist/server/services/cartServices');
const ProductModels = require('../dist/server/models/productModels');

let client;

function addTestProduct(name, price, quantity) {
  return ProductModels.addProduct(client, name, price, quantity, 'clothing', 'Test description');
}

beforeAll(async () => {
  client = createTestClient();
  await client.connect();
});

afterAll(async () => {
  await client.end();
});

beforeEach(async () => {
  await client.query(`TRUNCATE TABLE cart RESTART IDENTITY CASCADE;`);
  await client.query(`TRUNCATE TABLE products RESTART IDENTITY CASCADE;`);
  await client.query(`TRUNCATE TABLE users RESTART IDENTITY CASCADE;`);

  await client.query(`INSERT INTO users (username, password) VALUES ($1, $2)`, ['testuser', 'hashedpassword']);
});

describe('Cart Services', () => {
  test('adds a product to the cart successfully', async () => {
    const product = await addTestProduct('Test Product', 9.99, 5);

    await CartServices.addToCart(client, 1, product.id, 1);

    const res = await client.query(`SELECT * FROM cart WHERE user_id = $1 AND product_id = $2`, [1, product.id]);
    expect(res.rowCount).toBe(1);
    expect(res.rows[0].quantity).toBe(1);
    expect(await ProductModels.amountInStock(client, product.id)).toBe(4);
  });

  test('throws error when adding non-existent product', async () => {
    await expect(CartServices.addToCart(client, 1, 999, 1)).rejects.toThrow('Product with ID 999 does not exist.');
  });

  test('throws error when adding out-of-stock product', async () => {
    const product = await addTestProduct('Out of Stock', 19.99, 0);

    await expect(CartServices.addToCart(client, 1, product.id, 1)).rejects.toThrow(`Product Out of Stock is out of stock.`);
  });

  test('rejects an add larger than the remaining stock without changing the cart', async () => {
    const product = await addTestProduct('Limited Stock', 19.99, 2);
    await CartServices.addToCart(client, 1, product.id, 1);

    await expect(CartServices.addToCart(client, 1, product.id, 2)).rejects.toMatchObject({ status: 400 });

    const items = await CartServices.allCartItems(client, 1);
    expect(items[0].quantity).toBe(1);
    expect(await ProductModels.amountInStock(client, product.id)).toBe(1);
  });

  test('deletes product from cart successfully', async () => {
    const product = await addTestProduct('Delete Product', 12.99, 5);

    await CartServices.addToCart(client, 1, product.id, 1);
    await CartServices.deleteFromCart(client, 1, product.id);

    const res = await client.query(`SELECT * FROM cart WHERE user_id = $1 AND product_id = $2`, [1, product.id]);
    expect(res.rowCount).toBe(0);
    expect(await ProductModels.amountInStock(client, product.id)).toBe(5);
  });

  test('throws error when deleting non-existent product', async () => {
    await expect(CartServices.deleteFromCart(client, 1, 999)).rejects.toThrow('Product with ID 999 does not exist.');
  });

  test('updates quantity in cart successfully', async () => {
    const product = await addTestProduct('Quantity Product', 15.99, 10);
    await CartServices.addToCart(client, 1, product.id, 1);

    const newQuantity = await CartServices.changeQuantity(client, 1, product.id, 3);
    expect(newQuantity).toBe(3);

    const result = await client.query(
      'SELECT quantity FROM cart WHERE user_id = $1 AND product_id = $2',
      [1, product.id]
    );
    expect(result.rows[0].quantity).toBe(3);
  });

  test('throws error when new quantity exceeds stock', async () => {
    const product = await addTestProduct('Limited Product', 20.00, 2);
    await CartServices.addToCart(client, 1, product.id, 1);

    await expect(CartServices.changeQuantity(client, 1, product.id, 5)).rejects.toThrow(
      'Cannot set quantity to 5. Only 1 available in stock.'
    );
  });
});
