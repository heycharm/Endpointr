import "dotenv/config";

import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured");
}

export const pool = new Pool({
  connectionString,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error);
});

export const db = drizzle(pool);

export async function checkDatabaseConnection(): Promise<void> {
  const client = await pool.connect();

  try {
    const result = await client.query(
      "SELECT current_database(), current_user, NOW()",
    );

    console.log("Neon PostgreSQL connected:", result.rows[0]);
  } finally {
    client.release();
  }
}
