import { hash } from 'bcrypt';
import type { Client } from 'pg';
import * as UserModels from '../models/userModels';
import type { UserRow } from '../types/userTypes';

export async function createUser(
  client: Pick<Client, 'query'>,
  username: UserRow['username'],
  password: string
): Promise<UserRow> {
  const hashedPassword = await hash(password, 10);
  return UserModels.createUser(client, username, hashedPassword);
}

export async function userExists(
  client: Pick<Client, 'query'>,
  username: UserRow['username']
): Promise<boolean> {
  const user = await UserModels.userExists(client, username);
  return user !== undefined;
}

export async function findUserByUsername(
  client: Pick<Client, 'query'>,
  username: UserRow['username']
): Promise<UserRow | undefined> {
  return UserModels.findUserByUsername(client, username);
}
