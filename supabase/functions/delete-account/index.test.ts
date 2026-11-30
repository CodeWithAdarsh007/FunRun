import assert from "node:assert/strict";

Deno.test(
  "reauthenticated deletion rejects cross-account access and resumes after Storage and Auth failures",
  async () => {
    const originalServe = Deno.serve;
    const originalFetch = globalThis.fetch;
    const env = {
      SUPABASE_URL: "https://funrun-test.invalid",
      SUPABASE_ANON_KEY: "fixture-public-key",
      SUPABASE_SERVICE_ROLE_KEY: "fixture-server-key",
      FUNRUN_ACCOUNT_DELETION_ENABLED: "true",
      FUNRUN_ACCOUNT_DELETION_TEST_EMAIL: "disposable@example.test",
    };
    const previous = new Map(
      Object.keys(env).map((key) => [key, Deno.env.get(key)]),
    );
    Object.entries(env).forEach(([key, value]) => Deno.env.set(key, value));
    let router: Deno.ServeHandler | undefined;
    Deno.serve = ((handler: Deno.ServeHandler) => {
      router = handler;
    }) as typeof Deno.serve;

    const user = {
      id: "f0000000-0000-4000-8000-000000000001",
      email: env.FUNRUN_ACCOUNT_DELETION_TEST_EMAIL,
      aud: "authenticated",
      role: "authenticated",
      app_metadata: { provider: "email" },
      user_metadata: {},
      identities: [{ provider: "email" }],
      created_at: "2026-11-30T00:00:00Z",
    };
    const other = {
      ...user,
      id: "f0000000-0000-4000-8000-000000000002",
      email: "other@example.test",
    };
    const hashByReceipt = new Map<
      string,
      "unstarted" | "pending" | "complete"
    >();
    const calls: string[] = [];
    let hasAuthUser = true;
    let hasAvatar = true;
    let storageFailure = true;
    let finalizeFailure = true;
    const json = (data: unknown, status = 200) =>
      Response.json(data, { status });
    globalThis.fetch = async (input, init) => {
      const req = new Request(input, init);
      const u = new URL(req.url);
      assert.equal(u.hostname, "funrun-test.invalid");
      const name = u.pathname.split("/").at(-1);
      if (u.pathname === "/auth/v1/user") {
        const auth = req.headers.get("authorization");
        if (auth === "Bearer other") return json(other);
        if (auth !== "Bearer fixture" || !hasAuthUser)
          return json({ code: "user_not_found" }, 401);
        return json(user);
      }
      if (u.pathname === "/auth/v1/token") {
        const body = await req.json();
        assert.equal(body.email, user.email);
        calls.push("verify-password");
        if (body.password !== "fixture-password")
          return json({ code: "invalid_credentials" }, 400);
        return json({
          access_token: "fresh-access",
          refresh_token: "fresh-refresh",
          expires_in: 3600,
          token_type: "bearer",
          user,
        });
      }
      assert.equal(req.headers.get("apikey"), env.SUPABASE_SERVICE_ROLE_KEY);
      if (u.pathname === "/auth/v1/logout") {
        assert.equal(req.headers.get("authorization"), "Bearer fresh-access");
        return new Response(null, { status: 204 });
      }
      if (u.pathname.startsWith("/rest/v1/rpc/")) {
        const data = await req.json();
        const hash = data.p_digest;
        assert.match(hash, /^[a-f0-9]{64}$/);
        const current = hashByReceipt.get(hash);
        if (name === "funrun_prepare_deletion") {
          assert.equal(data.p_actor, user.id);
          hashByReceipt.set(hash, "unstarted");
        } else if (name === "funrun_deletion_job") {
          return json(
            current
              ? {
                  state: current,
                  actor: current === "pending" ? user.id : null,
                }
              : null,
          );
        } else if (name === "funrun_cancel_deletion_intent") {
          return json(current === "unstarted" && hashByReceipt.delete(hash));
        } else if (name === "funrun_begin_deletion") {
          assert.equal(data.p_actor, user.id);
          if (!current) return json({ code: "22023" }, 400);
          calls.push("begin");
          hashByReceipt.set(hash, "pending");
        } else if (name === "funrun_finish_deletion") {
          assert.equal(data.p_actor, user.id);
          assert(!hasAvatar && !hasAuthUser);
          if (finalizeFailure) return json({ code: "57014" }, 500);
          calls.push("finish");
          hashByReceipt.set(hash, "complete");
        } else assert.fail("Unexpected RPC");
        return new Response(null, { status: 204 });
      }
      if (u.pathname.endsWith("/object/list/funrun-avatars")) {
        assert.equal((await req.json()).prefix, user.id);
        if (storageFailure)
          return json({ message: "Fixture interruption" }, 500);
        return json(hasAvatar ? [{ name: "1234-a.jpg" }] : []);
      }
      if (u.pathname.endsWith("/object/funrun-avatars")) {
        assert.deepEqual((await req.json()).prefixes, [
          `${user.id}/1234-a.jpg`,
        ]);
        calls.push("remove-avatar");
        hasAvatar = false;
        return json([]);
      }
      if (u.pathname === "/auth/v1/admin/users/" + user.id) {
        if (!hasAuthUser) return json({ code: "user_not_found" }, 404);
        if (req.method === "GET") return json(user);
        assert.equal(req.method, "DELETE");
        assert(!hasAvatar);
        calls.push("delete-auth-user");
        hasAuthUser = false;
        return json(user);
      }
      assert.fail("Unexpected request");
    };

    try {
      await import("./index.ts");
      assert(router);
      const send = async (fields: Record<string, string>, token?: string) => {
        const response = await router!(
          new Request("https://function-test.invalid", {
            method: "POST",
            headers: token ? { authorization: "Bearer " + token } : {},
            body: JSON.stringify(fields),
          }),
          {} as Deno.ServeHandlerInfo,
        );
        return await response.json();
      };
      assert.equal(
        (await send({ operation: "prepare" })).state,
        "unauthorized",
      );
      assert.equal(
        (await send({ operation: "prepare" }, "other")).state,
        "forbidden",
      );
      Deno.env.set("FUNRUN_ACCOUNT_DELETION_ENABLED", "false");
      assert.equal(
        (await send({ operation: "availability" }, "fixture")).state,
        "disabled",
      );
      Deno.env.set("FUNRUN_ACCOUNT_DELETION_ENABLED", "true");
      assert.equal(
        (await send({ operation: "availability" }, "fixture")).state,
        "available",
      );
      const first = await send({ operation: "prepare" }, "fixture");
      assert.equal(
        (await send({ operation: "cancel", receipt: first.receipt })).state,
        "cancelled",
      );
      assert.equal(
        (await send({ operation: "resume", receipt: first.receipt })).state,
        "unknown",
      );
      const { receipt } = await send({ operation: "prepare" }, "fixture");
      const start = {
        operation: "start",
        receipt,
        confirmation: "DELETE",
        password: "fixture-password",
      };
      assert.equal(
        (await send({ ...start, userId: other.id }, "fixture")).state,
        "invalid_request",
      );
      assert.equal(
        (await send({ ...start, confirmation: "WRONG" }, "fixture")).state,
        "invalid_request",
      );
      assert.equal(
        (await send({ ...start, password: "wrong" }, "fixture")).state,
        "invalid_credentials",
      );
      assert(!calls.includes("begin"));
      assert.equal((await send(start, "fixture")).state, "pending");
      assert(hasAuthUser && hasAvatar);
      storageFailure = false;
      assert.equal(
        (await send({ operation: "resume", receipt })).state,
        "pending",
      );
      assert(!hasAuthUser && !hasAvatar);
      assert.equal(
        (await send({ operation: "prepare" }, "fixture")).state,
        "unauthorized",
      );
      finalizeFailure = false;
      assert.equal(
        (await send({ operation: "resume", receipt })).state,
        "complete",
      );
      assert.equal(
        (await send({ operation: "resume", receipt })).state,
        "complete",
      );
      assert.equal(
        (await send({ operation: "resume", receipt: "a".repeat(64) })).state,
        "unknown",
      );
      assert.deepEqual(calls, [
        "verify-password",
        "verify-password",
        "begin",
        "remove-avatar",
        "delete-auth-user",
        "finish",
      ]);
    } finally {
      Deno.serve = originalServe;
      globalThis.fetch = originalFetch;
      for (const [key, value] of previous) {
        if (value === undefined) Deno.env.delete(key);
        else Deno.env.set(key, value);
      }
    }
  },
);
