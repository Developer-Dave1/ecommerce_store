import { Pool } from 'pg';
import config from './config';

const client = new Pool(config.database);

client.query('SELECT NOW()')
  .then(() => console.log(`PostgreSQL connected to ${config.database.database}`))
  .catch((error: unknown) => {
    console.error('DB Connection Error:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });

export = client;
