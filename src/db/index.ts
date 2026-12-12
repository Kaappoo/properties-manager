import { neon, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';
import * as dotenv from 'dotenv';

dotenv.config();

if (!process.env.DATABASE_URL) {
  console.warn('DATABASE_URL is not set. Please add it to your .env file.');
}

// Optional: point the driver at a local Neon-compatible HTTP endpoint (local development/testing).
if (process.env.NEON_FETCH_ENDPOINT) {
  neonConfig.fetchEndpoint = process.env.NEON_FETCH_ENDPOINT;
}

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle(sql, { schema });
