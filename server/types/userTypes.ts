import type { LoginIdentity } from '../../sharedTypes/userTypes';

export type UserRow = Pick<LoginIdentity, 'username'> & {
  id: number;
  password: string;
  is_admin: LoginIdentity['isAdmin'];
};
