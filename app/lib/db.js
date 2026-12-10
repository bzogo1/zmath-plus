import { neon } from '@neondatabase/serverless';

const connectionString = process.env.DATABASE_URL;

export const sql = connectionString ? neon(connectionString) : null;

export function requireSql() {
  if (!sql) throw new Error('DATABASE_URL is missing. Run `neon env pull` or `neon deploy`.');
  return sql;
}
