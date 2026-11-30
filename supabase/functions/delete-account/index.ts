import { createClient } from "npm:@supabase/supabase-js@2.119.2";

const headers = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers":
    "authorization, apikey, content-type, x-client-info",
  "access-control-allow-methods": "POST, OPTIONS",
  "cache-control": "no-store",
};
const format = /^[0-9a-f]{64}$/;
const callerOptions = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
};
const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
const digest = async (receipt: string) =>
  hex(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(receipt)),
    ),
  );
const reply = (state: string, status = 200) =>
  Response.json({ state }, { status, headers });

async function readPayload(req: Request): Promise<Record<string, unknown>> {
  const reader = req.body?.getReader();
  if (!reader) return {};
  const decoder = new TextDecoder();
  let body = "",
    bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 8192) {
      await reader.cancel();
      throw Error("Body too large");
    }
    body += decoder.decode(value, { stream: true });
  }
  const parsed = JSON.parse(body + decoder.decode());
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
    throw Error("Invalid body");
  return parsed;
}

type ActorDigest = { p_actor: string; p_digest: string };
type Digest = { p_digest: string };
type Database = {
  public: {
    Tables: Record<never, never>;
    Views: Record<never, never>;
    Functions: {
      funrun_prepare_deletion: { Args: ActorDigest; Returns: undefined };
      funrun_begin_deletion: { Args: ActorDigest; Returns: undefined };
      funrun_finish_deletion: { Args: ActorDigest; Returns: undefined };
      funrun_cancel_deletion_intent: { Args: Digest; Returns: boolean };
      funrun_deletion_job: {
        Args: Digest;
        Returns: {
          state: "pending" | "complete" | "unstarted";
          actor?: string | null;
        } | null;
      };
    };
  };
};
type Admin = ReturnType<typeof createClient<Database>>;
async function continueDeletion(admin: Admin, hash: string) {
  const job = await admin.rpc("funrun_deletion_job", { p_digest: hash });
  if (job.error) return reply("unavailable", 503);
  if (!job.data) return reply("unknown");
  if (job.data.state === "complete") return reply("complete");
  if (job.data.state === "unstarted") return reply("unstarted");
  const actor = job.data.actor;
  if (job.data.state !== "pending" || typeof actor !== "string")
    return reply("unavailable", 503);

  // Move objects through the Storage API so the underlying blobs are removed.
  const bucket = admin.storage.from("funrun-avatars");
  for (let batch = 0; batch < 8; batch++) {
    const entries = await bucket.list(actor, {
      limit: 100,
      sortBy: { column: "name", order: "asc" },
    });
    if (entries.error) return reply("pending", 202);
    if (entries.data.length === 0) {
      await admin.auth.admin.deleteUser(actor, false).catch(() => {});
      // Auth can lose its HTTP response after deleting the user. The final
      // transaction checks the authoritative Auth and Storage tables directly.
      const finalized = await admin.rpc("funrun_finish_deletion", {
        p_digest: hash,
        p_actor: actor,
      });
      return finalized.error ? reply("pending", 202) : reply("complete");
    }
    const removed = await bucket.remove(
      entries.data.map((entry) => `${actor}/${entry.name}`),
    );
    if (removed.error) return reply("pending", 202);
  }
  return reply("pending", 202);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS")
    return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply("invalid_request", 405);
  let body: Record<string, unknown>;
  try {
    body = await readPayload(req);
  } catch {
    return reply("invalid_request", 400);
  }
  const { operation, receipt, password, confirmation } = body;
  const fields =
    operation === "start"
      ? ["operation", "receipt", "password", "confirmation"]
      : operation === "resume" || operation === "cancel"
        ? ["operation", "receipt"]
        : ["operation"];
  if (Object.keys(body).some((key) => !fields.includes(key)))
    return reply("invalid_request", 400);

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const publicKey = Deno.env.get("SUPABASE_ANON_KEY");
    if (!url || !secret || !publicKey) return reply("unavailable", 503);
    const admin = createClient<Database>(url, secret, callerOptions);
    if (operation === "resume" || operation === "cancel") {
      // The random receipt can only resume its own previously reauthenticated
      // deletion, or cancel an intent that has not begun. It grants no data access.
      if (typeof receipt !== "string" || !format.test(receipt))
        return reply("invalid_request", 400);
      const hash = await digest(receipt);
      if (operation === "cancel") {
        const result = await admin.rpc("funrun_cancel_deletion_intent", {
          p_digest: hash,
        });
        if (result.error) return reply("unavailable", 503);
        if (result.data === true) return reply("cancelled");
      }
      return await continueDeletion(admin, hash);
    }

    if (
      operation !== "availability" &&
      operation !== "prepare" &&
      operation !== "start"
    )
      return reply("invalid_request", 400);
    if (Deno.env.get("FUNRUN_ACCOUNT_DELETION_ENABLED") !== "true")
      return reply("disabled", 503);
    const token = /^Bearer (\S+)$/i.exec(
      req.headers.get("authorization") ?? "",
    )?.[1];
    if (!token) return reply("unauthorized", 401);
    const auth = createClient(url, publicKey, callerOptions).auth;
    const verified = await auth.getUser(token);
    const user = verified.data.user;
    if (verified.error || !user) return reply("unauthorized", 401);
    const allowedEmail = Deno.env.get("FUNRUN_ACCOUNT_DELETION_TEST_EMAIL");
    const email = user.email;
    if (
      !email ||
      !user.identities?.some((identity) => identity.provider === "email") ||
      (allowedEmail && email.toLowerCase() !== allowedEmail.toLowerCase())
    )
      return reply("forbidden", 403);

    if (operation === "availability") {
      const scaffold = await admin.rpc("funrun_deletion_job", {
        p_digest: "0".repeat(64),
      });
      return scaffold.error ? reply("unavailable", 503) : reply("available");
    }
    if (operation === "prepare") {
      const proof = hex(crypto.getRandomValues(new Uint8Array(32)));
      const prepared = await admin.rpc("funrun_prepare_deletion", {
        p_actor: user.id,
        p_digest: await digest(proof),
      });
      return prepared.error
        ? reply("unavailable", 503)
        : Response.json({ state: "prepared", receipt: proof }, { headers });
    }

    if (
      confirmation !== "DELETE" ||
      typeof password !== "string" ||
      !password ||
      password.length > 1024 ||
      typeof receipt !== "string" ||
      !format.test(receipt)
    )
      return reply("invalid_request", 400);
    // Auth verifies the password now. The ID from this fresh sign-in must match
    // the verified caller. The request has no field for a target user or email.
    const fresh = await auth.signInWithPassword({ email, password });
    if (!fresh.data.session || fresh.data.user?.id !== user.id)
      return reply("invalid_credentials", 403);
    const hash = await digest(receipt);
    try {
      const started = await admin.rpc("funrun_begin_deletion", {
        p_actor: user.id,
        p_digest: hash,
      });
      if (started.error)
        return started.error.code === "22023"
          ? reply("invalid_intent", 409)
          : reply("unavailable", 503);
    } finally {
      // Invalidate the additional session created by the password check.
      await admin.auth.admin
        .signOut(fresh.data.session.access_token, "local")
        .catch(() => {});
    }
    return await continueDeletion(admin, hash);
  } catch {
    return reply("unavailable", 503);
  }
});
