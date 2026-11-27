import type { Pool } from 'pg';

declare const client: Pool;
export = client;
