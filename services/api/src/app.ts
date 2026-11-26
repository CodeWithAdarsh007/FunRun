import { randomUUID } from "node:crypto";
import express, { type ErrorRequestHandler, Router } from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import pino from "pino";
import type { HealthResponse } from "@funrun/shared";
import { readConfig, type Config } from "./config.js";

export function createApp(config: Config = readConfig()) {
  const app = express();
  const logger = pino({ level: config.LOG_LEVEL });
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    const requestId = randomUUID();
    const start = performance.now();
    res.locals.requestId = requestId;
    res.setHeader("X-Request-Id", requestId);
    // Never log bodies, query parameters, tokens, GPS coordinates or raw paths.
    res.on("finish", () =>
      logger.info(
        {
          requestId,
          method: req.method,
          route: req.route?.path ?? "unmatched",
          status: res.statusCode,
          durationMs: Math.round(performance.now() - start),
        },
        "request",
      ),
    );
    next();
  });
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) =>
        callback(null, !origin || config.CORS_ORIGINS.includes(origin)),
      credentials: false,
    }),
  );
  app.use(
    rateLimit({
      windowMs: 60_000,
      limit: 120,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      handler: (_req, res) =>
        res
          .status(429)
          .json({
            error: {
              code: "RATE_LIMITED",
              message: "Try again later",
              requestId: res.locals.requestId,
            },
          }),
    }),
  );
  app.use(express.json({ limit: "64kb" }));
  app.get("/health", (_req, res) => {
    const body: HealthResponse = {
      status: "ok",
      service: "funrun-api",
      version: "v1",
    };
    res.json(body);
  });
  const v1 = Router();
  // Mount authenticated domain routers here as they are implemented.
  app.use("/v1", v1);
  app.use((_req, res) =>
    res
      .status(404)
      .json({
        error: {
          code: "NOT_FOUND",
          message: "Route not found",
          requestId: res.locals.requestId,
        },
      }),
  );
  const errors: ErrorRequestHandler = (error, _req, res, _next) => {
    const status =
      error.status === 400 ? 400 : error.status === 413 ? 413 : 500;
    const code =
      status === 400
        ? "INVALID_REQUEST"
        : status === 413
          ? "PAYLOAD_TOO_LARGE"
          : "INTERNAL_ERROR";
    logger.error({ requestId: res.locals.requestId, code }, "request failed");
    res
      .status(status)
      .json({
        error: {
          code,
          message:
            status === 500 ? "Unexpected server error" : "Invalid request",
          requestId: res.locals.requestId,
        },
      });
  };
  app.use(errors);
  return app;
}
