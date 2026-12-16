import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const port = z.coerce.number().int().min(1).max(65535);

const envSchema = z.object({
  PORT: port,
  GOOGLE_CLIENT_ID: z.string().trim().min(1),
  // DB_HOST: z.string().trim().min(1),
  // DB_PORT: port,
  // POSTGRES_DB: z.string().trim().min(1),
  // POSTGRES_USER: z.string().trim().min(1),
  // POSTGRES_PASSWORD: z.string().min(1),
  REDIS_URL: z.string().trim().min(1),
  DATABASE_URL: z.string().trim().min(1),
});

export const env = envSchema.parse(process.env);
