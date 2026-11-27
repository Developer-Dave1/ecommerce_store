import type { QueryClient } from '../types/dbTypes';
import type { UserRow } from '../types/modelTypes';

export async function createUser(
  client: QueryClient,
  username: UserRow['username'],
  hashedPassword: UserRow['password']
): Promise<UserRow> {
  const result = await client.query<UserRow>(
    'INSERT INTO users (username, password) VALUES ($1, $2) RETURNING *',
    [username, hashedPassword]
  );
  console.log(`User ${username} saved to database.`);
  return result.rows[0];
}

export async function findUserByUsername(
  client: QueryClient,
  username: UserRow['username']
): Promise<UserRow | undefined> {
  const result = await client.query<UserRow>(
    'SELECT * FROM users WHERE username = $1',
    [username]
  );
  return result.rows[0];
}

export const userExists = findUserByUsername;
