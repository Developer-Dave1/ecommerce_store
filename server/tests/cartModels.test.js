jest.setTimeout(20000);

const { createTestClient } = require('./testDatabase');
const CartModels = require('../dist/server/models/cartModels');

let client;

async function insertProduct(name, price, quantity) {
  const result = await client.query(
    `INSERT INTO products (product_name, price, quantity, product_type, description)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [name, price, quantity, 'test', 'Cart test product']
  );
  return result.rows[0];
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

describe('Cart Models', () => {
  test('add item to cart', async () => {
    const newProduct = await insertProduct('Test Product', 9.99, 5);

    await CartModels.addToCart(client, 1, newProduct.id, 2);

    const result = await client.query('SELECT * FROM cart WHERE user_id = $1 AND product_id = $2', [1, newProduct.id]);
    expect(result.rowCount).toBe(1);
    expect(result.rows[0].user_id).toBe(1);
    expect(result.rows[0].product_id).toBe(newProduct.id);
    expect(result.rows[0].quantity).toBe(2);
  });

  test('delete item from cart', async () => {
    const newProduct = await insertProduct('Test Product', 9.99, 5);
    await CartModels.addToCart(client, 1, newProduct.id, 1);
    await CartModels.deleteFromCart(client, 1, newProduct.id);

    const result = await client.query('SELECT * FROM cart WHERE user_id = $1 AND product_id = $2', [1, newProduct.id]);
    expect(result.rowCount).toBe(0);
  });

  test('retrieve all items in cart', async () => {
    const product1 = await insertProduct('Product One', 10.99, 5);
    const product2 = await insertProduct('Product Two', 20.99, 3);

    await CartModels.addToCart(client, 1, product2.id, 1);
    await CartModels.addToCart(client, 1, product1.id, 2);

    const items = await CartModels.allCartItems(client, 1);

    expect(items).toMatchObject([
      { product_id: product1.id, product_name: 'Product One', quantity: 2, price: '10.99' },
      { product_id: product2.id, product_name: 'Product Two', quantity: 1, price: '20.99' },
    ]);
  });
});
