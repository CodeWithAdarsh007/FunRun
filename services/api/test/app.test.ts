import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { z } from "zod";
import express from "express";
import { healthSchema } from "@funrun/shared";
import { createApp } from "../src/app.js";
import { readConfig } from "../src/config.js";
import { validateBody } from "../src/validation.js";

const app = createApp(readConfig({ NODE_ENV: "test", LOG_LEVEL: "silent" }));
test("health conforms to contract and security headers", async () => {
  const response = await request(app).get("/health").expect(200);
  assert.equal(healthSchema.parse(response.body).status, "ok");
  assert.ok(response.headers["x-request-id"]);
  assert.equal(response.headers["x-content-type-options"], "nosniff");
  assert.equal(response.headers["x-powered-by"], undefined);
});
test("unimplemented gameplay routes cannot report success", async () => {
  for (const path of [
    "/v1/activities",
    "/v1/territories/one/claim",
    "/v1/auth",
  ]) {
    const response = await request(app)
      .post(path)
      .send({ xp: 999, owner: "me" })
      .expect(404);
    assert.equal(response.body.error.code, "NOT_FOUND");
  }
});
test("CORS only exposes configured origins", async () => {
  const allowed = await request(app)
    .get("/health")
    .set("Origin", "http://localhost:8081");
  assert.equal(
    allowed.headers["access-control-allow-origin"],
    "http://localhost:8081",
  );
  const denied = await request(app)
    .get("/health")
    .set("Origin", "https://untrusted.example");
  assert.equal(denied.headers["access-control-allow-origin"], undefined);
});
test("malformed and oversized JSON receive safe errors", async () => {
  const malformed = await request(app)
    .post("/v1/activities")
    .set("Content-Type", "application/json")
    .send("{")
    .expect(400);
  assert.equal(malformed.body.error.code, "INVALID_REQUEST");
  const large = await request(app)
    .post("/v1/activities")
    .send({ data: "x".repeat(70000) })
    .expect(413);
  assert.equal(large.body.error.code, "PAYLOAD_TOO_LARGE");
});
test("environment rejects invalid ports and wildcard CORS", () => {
  assert.throws(() => readConfig({ PORT: "-1" }));
  assert.throws(() => readConfig({ CORS_ORIGINS: "*" }));
});
test("validation middleware rejects malformed fields and strips unknown authority", async () => {
  const harness = express().use(express.json());
  harness.set("env", "test");
  harness.post(
    "/",
    validateBody(z.object({ name: z.string().min(1) })),
    (req, res) => res.json(req.body),
  );
  await request(harness).post("/").send({ name: "" }).expect(400);
  const response = await request(harness)
    .post("/")
    .send({ name: "runner", xp: 9000 })
    .expect(200);
  assert.deepEqual(response.body, { name: "runner" });
});
