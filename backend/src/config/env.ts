import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z
    .string()
    .default("5000")
    .transform((value) => Number.parseInt(value, 10))
    .refine((port) => Number.isInteger(port) && port > 0 && port < 65536, {
      message: "PORT must be a valid port number.",
    }),
  SUPABASE_URL: z.string().url("SUPABASE_URL must be a valid URL."),
  SUPABASE_PUBLISHABLE_KEY: z
    .string()
    .min(1, "SUPABASE_PUBLISHABLE_KEY is required."),
  FRONTEND_URL: z
    .string()
    .url("FRONTEND_URL must be a valid URL.")
    .transform((url) => url.replace(/\/+$/, ""))
    .optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid environment configuration: ${details}`);
}

export const env = parsed.data;
