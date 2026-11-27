import type { Client } from 'pg';

export type QueryClient = Pick<Client, 'query'>;
