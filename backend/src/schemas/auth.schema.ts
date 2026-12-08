import { z } from "zod";

export const googleAuthSchema = z.object({
  body: z.object({
    idToken: z.string().trim().min(1),
  }),
});
