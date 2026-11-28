jest.mock('../dist/server/services/cartServices');
jest.mock('../dist/server/lib/client', () => ({ query: jest.fn() }));

const CartServices = require('../dist/server/services/cartServices');
const CartController = require('../dist/server/controllers/cartController');
const client = require('../dist/server/lib/client');

describe('Cart Controller', () => {
  let req;
  let res;

  beforeEach(() => {
    req = {
      session: {
        user_id: 1,
        username: 'testuser',
      }
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
    };

    CartServices.allCartItems.mockReset();
  });

  test('returns cart items and total as JSON', async () => {
    const fakeItems = [
      { id: 1, user_id: 1, product_id: 10, product_name: 'Test Product', quantity: 2, price: '12.50' },
      { id: 2, user_id: 1, product_id: 11, product_name: 'Another Product', quantity: 1, price: '4.99' },
    ];
    CartServices.allCartItems.mockResolvedValue(fakeItems);

    await CartController.allCartItems(req, res);

    expect(CartServices.allCartItems).toHaveBeenCalledWith(client, 1);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ items: fakeItems, total: '29.99' });
  });

  test('returns a 500 response when the service fails', async () => {
    const error = new Error('Service failed');
    CartServices.allCartItems.mockRejectedValue(error);

    await CartController.allCartItems(req, res);

    expect(CartServices.allCartItems).toHaveBeenCalledWith(client, 1);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Failed to load cart items.' });
  });
});
