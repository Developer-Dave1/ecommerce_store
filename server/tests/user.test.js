const { createTestClient } = require('./testDatabase');
const UserModels = require('../dist/server/models/userModels');

let client;

beforeAll(async () => {
  client = createTestClient();
  await client.connect();
});

afterAll(async () => {
  await client.end();
});

beforeEach(async () => {
  await client.query('TRUNCATE users RESTART IDENTITY CASCADE');
});

test('add user to database', async () => {
  const user = await UserModels.createUser(client, 'steve', 'test-password-hash');

  const result = await client.query('SELECT id, username FROM users WHERE id = $1', [user.id]);
  expect(result.rows).toEqual([{ id: user.id, username: 'steve' }]);
});

test('user lookup returns no row after deletion from the database', async () => {
  const user = await UserModels.createUser(client, 'username', 'test-password-hash');

  const deleted = await client.query('DELETE FROM users WHERE id = $1', [user.id]);
  expect(deleted.rowCount).toBe(1);
  expect(await UserModels.findUserByUsername(client, user.username)).toBeUndefined();
});
