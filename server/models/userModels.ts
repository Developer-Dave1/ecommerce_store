import type { Client } from 'pg';
import type { UserRow } from '../types/userTypes';

export async function createUser(
  client: Pick<Client, 'query'>,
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
  client: Pick<Client, 'query'>,
  username: UserRow['username']
): Promise<UserRow | undefined> {
  const result = await client.query<UserRow>(
    'SELECT * FROM users WHERE username = $1',
    [username]
  );
  return result.rows[0];
}

export const userExists = findUserByUsername;
