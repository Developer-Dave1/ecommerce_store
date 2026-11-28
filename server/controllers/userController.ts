import client from '../lib/client';
import { compare } from 'bcrypt';
import type { Request, Response } from 'express';
import * as UserServices from '../services/userServices';
import type { UserRow } from '../types/modelTypes';
import type { Credentials } from '../types/controllerTypes';

function describeError(error: unknown): string {
  return error instanceof Error ? `${error.name} - ${error.message}` : String(error);
}

async function establishSession(
  req: Request,
  user: Pick<UserRow, 'id' | 'username' | 'is_admin'>
): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    req.session.regenerate(error => error ? reject(error) : resolve());
  });

  req.session.user_id = user.id;
  req.session.username = user.username;
  req.session.isAdmin = user.is_admin;

  await new Promise<void>((resolve, reject) => {
    req.session.save(error => error ? reject(error) : resolve());
  });
}

export async function login(
  req: Request<Record<string, string>, unknown, Credentials>,
  res: Response
): Promise<Response> {
  const { username, password } = req.body;

  try {
    const user = await UserServices.findUserByUsername(client, username);

    if (!user || !(await compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    await establishSession(req, user);
    return res.status(200).json({ message: 'Login successful.', isAdmin: user.is_admin });
  } catch (error) {
    console.error(`Login error: ${describeError(error)}`);
    return res.status(500).json({ error: 'Failed to log in.' });
  }
}

export async function createUser(
  req: Request<Record<string, string>, unknown, Credentials>,
  res: Response
): Promise<Response> {
  const { username, password } = req.body;

  try {
    const existingUser = await UserServices.findUserByUsername(client, username);
    if (existingUser) {
      return res.status(400).json({ error: 'This username already exists.' });
    }

    const newUser = await UserServices.createUser(client, username, password);
    await establishSession(req, newUser);
    return res.status(201).json({
      message: 'Account created successfully.',
      username: newUser.username,
      isAdmin: newUser.is_admin,
    });
  } catch (error) {
    console.error(`Error creating a new user: ${describeError(error)}`);
    return res.status(500).json({ error: 'Failed to create user.' });
  }
}

export function getSession(req: Request, res: Response): Response {
  res.set('Cache-Control', 'no-store');
  if (!req.session.user_id || !req.session.username) {
    return res.status(401).json({ error: 'Please log in.' });
  }
  return res.json({ username: req.session.username, isAdmin: req.session.isAdmin === true });
}

export async function logout(
  req: Request,
  res: Response
): Promise<Response> {
  try {
    await new Promise<void>((resolve, reject) => {
      req.session.destroy(error => error ? reject(error) : resolve());
    });
    res.clearCookie('connect.sid', { path: '/' });
    return res.status(200).json({ message: 'Logout successful.' });
  } catch (error) {
    console.error(`Logout error: ${describeError(error)}`);
    return res.status(500).json({ error: 'Failed to log out.' });
  }
}
