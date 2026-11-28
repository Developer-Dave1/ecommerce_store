jest.setTimeout(20000);

const { createTestClient } = require('./testDatabase');

jest.mock('../dist/server/lib/client', () => ({
  query: (...args) => mockClient.query(...args),
}));

const pool = require('../dist/server/lib/client');
const ProductController = require('../dist/server/controllers/productsController');
const ProductModels = require('../dist/server/models/productModels');

let mockClient;
let res;

beforeAll(async () => {
  mockClient = createTestClient();
  await mockClient.connect();
});

afterAll(async () => {
  await mockClient.end();
});

beforeEach(async () => {
  await mockClient.query('TRUNCATE TABLE products RESTART IDENTITY CASCADE');
  res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('Product Controller', () => {
  test('returns the products as JSON', async () => {
    const first = await ProductModels.addProduct(mockClient, 'Test Product', 19.99, 10, 'clothing', 'Test description');
    const second = await ProductModels.addProduct(mockClient, 'Another Product', 29.99, 5, 'clothing', 'Another description');

    await ProductController.viewProducts({}, res);

    expect(res.json).toHaveBeenCalledWith([second, first]);
  });

  test('returns an empty product list as JSON', async () => {
    await ProductController.viewProducts({}, res);

    expect(res.json).toHaveBeenCalledWith([]);
  });

  test('returns a 500 response when the database query fails', async () => {
    jest.spyOn(pool, 'query').mockRejectedValueOnce(new Error('Forced query error'));

    await ProductController.viewProducts({}, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Error loading products.' });
  });
});
