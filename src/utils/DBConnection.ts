import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { Env } from '@/libs/Env';
import * as schema from '@/models/Schema';

// Legacy database connection for local development
export const createDbConnection = () => {
  const pool = new Pool({
    connectionString: Env.DATABASE_URL,
    max: 1,
  });

  return drizzle({
    client: pool,
    schema,
  });
};

// Supabase database connection for production
export const createSupabaseDbConnection = () => {
  const pool = new Pool({
    connectionString: Env.SUPABASE_URL.replace('https://', 'postgresql://postgres:'),
    max: 1,
  });

  return drizzle({
    client: pool,
    schema,
  });
};
