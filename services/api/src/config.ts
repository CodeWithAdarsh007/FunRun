import { z } from "zod";

const schema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  CORS_ORIGINS: z
    .string()
    .default("http://localhost:8081")
    .transform((value) =>
      value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    )
    .refine(
      (values) =>
        values.every((value) => {
          try {
            return new URL(value).origin === value;
          } catch {
            return false;
          }
        }),
      "Provide comma-separated exact origins; wildcards are forbidden",
    ),
  LOG_LEVEL: z
    .enum(["silent", "error", "warn", "info", "debug"])
    .default("info"),
});
export const readConfig = (env: NodeJS.ProcessEnv = process.env) =>
  schema.parse(env);
export type Config = ReturnType<typeof readConfig>;
