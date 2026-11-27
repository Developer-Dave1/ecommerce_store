import 'express-session';
import type { LoginIdentity } from '../../sharedTypes/userTypes';
import type { UserRow } from './modelTypes';

declare module 'express-session' {
  interface SessionData extends Partial<LoginIdentity> {
    user_id?: UserRow['id'];
  }
}
