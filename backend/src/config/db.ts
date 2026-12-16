import { Pool } from "pg";
import { env } from "./env.js";

export const pool = new Pool({
  // host: env.DB_HOST,
  // port: env.DB_PORT,
  // database: env.POSTGRES_DB,
  // user: env.POSTGRES_USER,
  // password: env.POSTGRES_PASSWORD,
  connectionString: env.DATABASE_URL,
  connectionTimeoutMillis: 3000,
});

pool.on("error", (error) => {
  console.error("Idle PostgreSQL connection failed:", error.message);
});
