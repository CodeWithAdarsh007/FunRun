import type { RequestHandler } from "express";
import type { z } from "zod";

export function validateBody<T>(schema: z.ZodType<T>): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success)
      return next(
        Object.assign(new Error("Invalid request body"), {
          status: 400,
          code: "INVALID_REQUEST",
        }),
      );
    req.body = result.data;
    next();
  };
}
