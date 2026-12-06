import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const port = z.coerce.number().int().min(1).max(65535);

const envSchema = z.object({
  PORT: port,
});

export const env = envSchema.parse(process.env);
