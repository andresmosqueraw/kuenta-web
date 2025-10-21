import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { Env } from '@/libs/Env';
import * as schema from '@/models/Schema';

// Supabase connection using postgres-js driver
export const createSupabaseConnection = () => {
  // Extract database credentials from Supabase URL
  const supabaseUrl = new URL(Env.SUPABASE_URL);
  const dbUrl = `postgresql://postgres:${Env.SUPABASE_SERVICE_ROLE_KEY}@${supabaseUrl.hostname}:5432/postgres`;

  const client = postgres(dbUrl, { max: 1 });

  return drizzle(client, { schema });
};

// Alternative connection using the Supabase client directly
export const createSupabaseDrizzleConnection = () => {
  const supabaseUrl = new URL(Env.SUPABASE_URL);
  const connectionString = `postgresql://postgres:${Env.SUPABASE_SERVICE_ROLE_KEY}@${supabaseUrl.hostname}:5432/postgres`;

  const client = postgres(connectionString, { max: 1 });

  return drizzle(client, { schema });
};
