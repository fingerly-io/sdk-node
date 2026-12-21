import { describe, expect, it, vi } from "vitest";
import {
  load,
  createProxy,
  FingerlyAPIError,
  FingerlyConnectionError,
  FingerlyTimeoutError,
  verifyWebhook,
} from "../src/index.js";
import { parseRetryAfter } from "../src/transport.js";
import { eventObject, eventRead } from "./fixtures.js";
const key = "fly_sk_development_test";
const proxyKey = "fly_px_development_test";
/** The browser's public key and page origin, forwarded beside the proxy key. */
const browserKey = {
  "x-api-key": "fly_pk_development_test",
  origin: "https://shop.test",
};
const missing = () =>
  Response.json(
    {
      error: { code: "event_not_found", message: "Not found", status: 404 },
      request_id: "trace",
    },
    { status: 404 },
  );
const event = eventRead(eventObject({ request_id: "stored" }));

describe("bounded event reads", () => {
  it("defaults to the Fingerly API and does not follow redirects", async () => {
    let target = "";
    let redirect: RequestRedirect | undefined;
    const client = load({
      secretKey: "fly_sk_development_test",
      fetchImpl: async (url, init) => {
        target = String(url);
        redirect = init?.redirect;
        return Response.json(event);
      },
    });
    await client.events.get("id/a");
    expect(target).toBe("https://api.fingerly.io/api/v1/events/id%2Fa");
    expect(redirect).toBe("manual");
  });
  it.each(["", ".", ".."])(
    "refuses the request id %j without sending a request",
    async (requestId) => {
      const fetchImpl = vi.fn(async () => Response.json(event));
      const client = load({ secretKey: key, fetchImpl });
      await expect(client.events.get(requestId)).rejects.toThrow(
        new TypeError("requestId is not a Fingerly request id"),
      );
      expect(fetchImpl).not.toHaveBeenCalled();
    },
  );
  it.each([
    ["id", "https://api.fingerly.io/api/v1/events/id"],
    ["a.b", "https://api.fingerly.io/api/v1/events/a.b"],
    ["...", "https://api.fingerly.io/api/v1/events/..."],
  ])("reads the request id %j", async (requestId, expected) => {
    let target = "";
    const client = load({
      secretKey: key,
      fetchImpl: async (url) => {
        target = String(url);
        return Response.json(event);
      },
    });
    await expect(client.events.get(requestId)).resolves.toMatchObject(event);
    expect(target).toBe(expected);
  });
  it("preserves structured error metadata and the old constructor", async () => {
    const client = load({ secretKey: key, fetchImpl: async () => missing() });
    await expect(client.events.get("missing")).rejects.toMatchObject({
      status: 404,
      code: "event_not_found",
      requestId: "trace",
    });
    expect(new FingerlyAPIError("old", 400).status).toBe(400);
  });
  it("handles non-JSON errors and does not expose bodies or credentials", async () => {
    const client = load({
      secretKey: key,
      fetchImpl: async () => new Response(key, { status: 502 }),
    });
    await expect(client.events.get("missing")).rejects.toMatchObject({
      status: 502,
      message: "Fingerly API returned HTTP 502",
    });
  });
  it("times out a fetch even when an injected implementation ignores cancellation", async () => {
    const client = load({
      secretKey: key,
      timeoutMs: 20,
      fetchImpl: () => new Promise(() => {}),
    });
    await expect(client.events.get("missing")).rejects.toBeInstanceOf(
      FingerlyTimeoutError,
    );
  });
  it("keeps the deadline active while receiving the body", async () => {
    const client = load({
      secretKey: key,
      timeoutMs: 20,
      fetchImpl: async () => new Response(new ReadableStream({ start() {} })),
    });
    await expect(client.events.get("missing")).rejects.toBeInstanceOf(
      FingerlyTimeoutError,
    );
  });
  it("preserves external cancellation and sends no request after pre-abort", async () => {
    const controller = new AbortController();
    const reason = new Error("customer cancelled");
    const fetchImpl = vi.fn(() => new Promise<Response>(() => {}));
    const client = load({ secretKey: key, fetchImpl });
    const read = client.events.get("id", controller.signal);
    controller.abort(reason);
    await expect(read).rejects.toBe(reason);
    fetchImpl.mockClear();
    await expect(client.events.get("id", controller.signal)).rejects.toBe(
      reason,
    );
    expect(fetchImpl).not.toHaveBeenCalled();
  });
  it("does not silently retry get or list", async () => {
    const fetchImpl = vi.fn(async () => missing());
    const client = load({ secretKey: key, fetchImpl });
    await expect(client.events.get("id")).rejects.toBeInstanceOf(
      FingerlyAPIError,
    );
    await expect(client.events.list()).rejects.toBeInstanceOf(FingerlyAPIError);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });
  it("rejects invalid deadlines and endpoints", () => {
    for (const timeoutMs of [0, -1, NaN, Infinity, 1.5, 2 ** 31])
      expect(() => load({ secretKey: key, timeoutMs })).toThrow(TypeError);
    for (const endpoint of [
      "file:///private",
      "https://user:pass@host",
      "https://host?key=value",
    ])
      expect(() => load({ secretKey: key, endpoint })).toThrow();
  });
});

describe("reading one event", () => {
  it("answers the event object with the archive keys beside it", async () => {
    const client = load({
      secretKey: key,
      fetchImpl: async () => Response.json(event),
    });
    const read = await client.events.get("id");
    expect(read.event.project_id).toBe(event.event.project_id);
    expect(read.event.visitor.id).toBe(event.event.visitor.id);
    expect(read.has_document).toBe(false);
    expect(read.consumed_at).toBeNull();
    expect(read.document).toBeNull();
  });
  it("refuses an event read or a row missing a key the contract requires", async () => {
    const respond = (answer: unknown) =>
      load({ secretKey: key, fetchImpl: async () => Response.json(answer) })
        .events;
    const unusable = { status: 200, code: "invalid_response" };
    const without = (path: string[]) => {
      const copy = structuredClone(event.event) as unknown as Record<
        string,
        Record<string, unknown>
      >;
      const parent = path.length === 1 ? copy : copy[path[0]!]!;
      delete (parent as Record<string, unknown>)[path[path.length - 1]!];
      return copy;
    };
    for (const path of [
      ["project_id"],
      ["tag"],
      ["risk"],
      ["signals"],
      ["velocity"],
      ["visitor", "identifiable"],
      ["visitor", "ai"],
      ["device", "agent"],
      ["network", "anonymity"],
    ]) {
      const broken = without(path);
      await expect(
        respond({ ...event, event: broken }).get("id"),
      ).rejects.toMatchObject(unusable);
      await expect(
        respond({ rows: [event.event, broken], page: 1, page_size: 50 }).list(),
      ).rejects.toMatchObject(unusable);
    }
    for (const missing of ["has_document", "consumed_at", "document"]) {
      const read: Record<string, unknown> = { ...event };
      delete read[missing];
      await expect(respond(read).get("id")).rejects.toMatchObject(unusable);
    }
    const signals = structuredClone(event.event.signals)!;
    delete (signals as Record<string, unknown>).vpn;
    await expect(
      respond({ ...event, event: { ...event.event, signals } }).get("id"),
    ).rejects.toMatchObject(unusable);
  });
  it("refuses an AI agent that is not what EventAI declares, on get and list", async () => {
    const agent = {
      id: "gptbot",
      name: "GPTBot",
      provider: "openai",
      provider_name: "OpenAI",
      purpose: "training",
      runtime: "provider_cloud",
      declared: true,
      verification: { method: "ip_list", result: "pass" },
    };
    const withAI = (ai: unknown) => ({
      ...event.event,
      visitor: { ...event.event.visitor, kind: "ai_bot", ai },
    });
    const respond = (answer: unknown) =>
      load({ secretKey: key, fetchImpl: async () => Response.json(answer) })
        .events;
    const { id: _id, ...noId } = agent;
    for (const ai of [
      "GPTBot",
      [],
      noId,
      { ...agent, name: null },
      { ...agent, id: 7 },
      { ...agent, provider: ["openai"] },
      { ...agent, provider_name: undefined },
      { ...agent, declared: "true" },
      { ...agent, verification: null },
      { ...agent, verification: { method: "ip_list" } },
    ]) {
      const unusable = { status: 200, code: "invalid_response" };
      await expect(
        respond({ ...event, event: withAI(ai) }).get("id"),
      ).rejects.toMatchObject(unusable);
      await expect(
        respond({
          rows: [event.event, withAI(ai)],
          page: 1,
          page_size: 50,
        }).list(),
      ).rejects.toMatchObject(unusable);
    }
    for (const rows of [null, undefined, {}, [null]])
      await expect(
        respond({ rows, page: 1, page_size: 50 }).list(),
      ).rejects.toMatchObject({ code: "invalid_response" });
    // An undeclared agent has null id and provider; open values and extra
    // fields pass as they arrived.
    const undeclared = { ...agent, id: null, provider: null, declared: false };
    expect(
      (await respond({ ...event, event: withAI(undeclared) }).get("id")).event
        .visitor.ai,
    ).toEqual(undeclared);
    const open = {
      ...agent,
      id: "not-yet-an-agent",
      provider: "not-yet-a-provider",
      purpose: "quantum",
      colour: "blue",
    };
    expect(
      (await respond({ ...event, event: withAI(open) }).get("id")).event.visitor
        .ai,
    ).toEqual(open);
  });
  it("makes exactly one request and never retries, whatever comes back", async () => {
    for (const status of [400, 401, 403, 404, 429, 500]) {
      const fetchImpl = vi.fn(async () =>
        Response.json({ error: { code: "other" } }, { status }),
      );
      await expect(
        load({ secretKey: key, fetchImpl }).events.get("id"),
      ).rejects.toMatchObject({ status });
      expect(fetchImpl).toHaveBeenCalledTimes(1);
    }
  });
  it("surfaces a missing event rather than waiting for one", async () => {
    // event_not_found is a request id that was never issued or is past
    // retention: there is nothing to wait for.
    const fetchImpl = vi.fn(async () => missing());
    await expect(
      load({ secretKey: key, fetchImpl }).events.get("id"),
    ).rejects.toMatchObject({
      status: 404,
      code: "event_not_found",
      isPending: false,
      retryAfter: null,
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
  it("tells a pending event apart from a missing one and does not wait", async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json(
        {
          error: { code: "event_pending", message: "Pending", status: 404 },
          request_id: "trace",
        },
        { status: 404, headers: { "retry-after": "2" } },
      ),
    );
    const error = (await load({ secretKey: key, fetchImpl })
      .events.get("id")
      .catch((e: unknown) => e)) as FingerlyAPIError;
    expect(error).toBeInstanceOf(FingerlyAPIError);
    expect(error).toMatchObject({
      status: 404,
      code: "event_pending",
      isPending: true,
      retryAfter: 2,
      requestId: "trace",
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
  it("wraps a transport failure in a connection error", async () => {
    const error = new Error("offline");
    const fetchImpl = vi.fn(async () => {
      throw error;
    });
    const read = load({ secretKey: key, fetchImpl }).events.get("id");
    await expect(read).rejects.toBeInstanceOf(FingerlyConnectionError);
    await expect(read).rejects.toMatchObject({
      message: "Could not reach the Fingerly API",
      cause: error,
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
  it("wraps a body cut off mid-stream in a connection error", async () => {
    const fetchImpl = async () =>
      new Response(
        new ReadableStream({
          start(controller) {
            controller.enqueue(new TextEncoder().encode('{"request_id":'));
            controller.error(new Error("socket reset"));
          },
        }),
      );
    await expect(
      load({ secretKey: key, fetchImpl }).events.get("id"),
    ).rejects.toBeInstanceOf(FingerlyConnectionError);
  });
  it("reports redirects, rate limits and unusable bodies as API errors", async () => {
    const respond = (response: Response) =>
      load({ secretKey: key, fetchImpl: async () => response }).events.get(
        "id",
      );
    await expect(
      respond(
        new Response(null, {
          status: 302,
          headers: { location: "https://elsewhere.test/" },
        }),
      ),
    ).rejects.toMatchObject({ status: 302, retryAfter: null });
    await expect(
      respond(
        Response.json(
          { error: { code: "rate_limited" }, request_id: "trace" },
          { status: 429, headers: { "retry-after": "7" } },
        ),
      ),
    ).rejects.toMatchObject({
      status: 429,
      code: "rate_limited",
      requestId: "trace",
      retryAfter: 7,
    });
    const later = new Date(Date.now() + 30_000).toUTCString();
    const dated = (await respond(
      new Response("", {
        status: 503,
        headers: { "retry-after": later, "x-request-id": "from-header" },
      }),
    ).catch((e: unknown) => e)) as FingerlyAPIError;
    expect(dated.requestId).toBe("from-header");
    expect(dated.retryAfter).toBeGreaterThanOrEqual(29);
    expect(dated.retryAfter).toBeLessThanOrEqual(30);
    // Neither a non-JSON success nor an oversized one is quoted or parsed.
    const garbled = await respond(
      new Response(`not json ${key}`, { status: 200 }),
    ).catch((e: Error) => e);
    expect(garbled).toBeInstanceOf(FingerlyAPIError);
    expect(garbled).toMatchObject({ status: 200, code: "invalid_response" });
    expect(String(garbled) + JSON.stringify(garbled)).not.toMatch(
      /not json|fly_sk/,
    );
    await expect(
      respond(new Response(new Uint8Array(4 * 1_048_576 + 1))),
    ).rejects.toMatchObject({ status: 200, code: "response_too_large" });
  });
  it.each([
    ["null", "null"],
    ["an array", "[]"],
    ["a string", '"event"'],
    ["a number", "5"],
  ])("refuses a 2xx whose JSON is %s on every read", async (_name, body) => {
    const client = load({
      secretKey: key,
      fetchImpl: async () => new Response(body),
    });
    const unusable = { status: 200, code: "invalid_response" };
    await expect(client.events.get("id")).rejects.toMatchObject(unusable);
    await expect(client.events.list()).rejects.toMatchObject(unusable);
    await expect(client.events.consume("id")).rejects.toMatchObject(unusable);
    // verify reads fields of the event: never a TypeError instead.
    await expect(client.events.verify("id")).rejects.toBeInstanceOf(
      FingerlyAPIError,
    );
    await expect(
      client.deviceCheck.write("id", { bit0: true }),
    ).rejects.toMatchObject(unusable);
    await expect(client.deviceCheck.query("id")).rejects.toMatchObject(
      unusable,
    );
    await expect(client.agents.sightings([])).rejects.toMatchObject(unusable);
  });
  it("parses both forms of Retry-After", () => {
    const now = Date.parse("2026-11-04T12:00:00Z");
    expect(parseRetryAfter(null, now)).toBeNull();
    expect(parseRetryAfter("0", now)).toBe(0);
    expect(parseRetryAfter(" 120 ", now)).toBe(120);
    expect(parseRetryAfter("Wed, 04 Nov 2026 12:00:10 GMT", now)).toBe(10);
    expect(parseRetryAfter("Wed, 04 Nov 2026 11:00:00 GMT", now)).toBe(0);
    expect(parseRetryAfter("-5", now)).toBeNull();
    expect(parseRetryAfter("soon", now)).toBeNull();
  });
  it("cancels immediately and cleans up its cancellation listeners", async () => {
    const controller = new AbortController();
    const add = vi.spyOn(controller.signal, "addEventListener");
    const remove = vi.spyOn(controller.signal, "removeEventListener");
    const fetchImpl = vi.fn(
      () => new Promise<Response>(() => {}),
    ) as unknown as typeof fetch;
    const read = load({ secretKey: key, fetchImpl }).events.get(
      "id",
      controller.signal,
    );
    await new Promise((resolve) => setTimeout(resolve, 5));
    controller.abort(new Error("stop"));
    await expect(read).rejects.toThrow("stop");
    expect(add.mock.calls.length).toBe(remove.mock.calls.length);
  });
});

describe("proxy boundary", () => {
  it("loads without a key and answers 500 until one is configured", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchImpl = vi.fn(async () => Response.json({}));
    for (const proxyKey of [undefined, "", key, "fly_px_nope"]) {
      // Module scope in a route file: must not throw during a build.
      const proxy = createProxy({
        proxyKey,
        clientIp: () => "127.0.0.1",
        fetchImpl,
      });
      for (let i = 0; i < 2; i++) {
        const r = await proxy(
          new Request("https://shop.test/k7x2qm4a", {
            method: "POST",
            headers: { "x-api-key": "fly_pk_development_test" },
            body: "{}",
          }),
        );
        expect(r.status).toBe(500);
        expect(r.headers.get("content-type")).toMatch(/^text\/plain/);
        expect(await r.text()).not.toMatch(/fingerly/i);
      }
    }
    expect(fetchImpl).not.toHaveBeenCalled();
    // Once per process, not once per request.
    expect(errors).toHaveBeenCalledTimes(1);
    errors.mockRestore();
  });
  it("refuses mismatched public credentials", async () => {
    const fetchImpl = vi.fn(async () => Response.json({}));
    const proxy = createProxy({
      proxyKey: "fly_px_development_test",
      clientIp: () => "127.0.0.1",
      fetchImpl,
    });
    for (const publicKey of [
      // Another environment, the proxy's own key, and rubbish.
      "fly_pk_production_test",
      key,
      "invalid",
    ]) {
      const r = await proxy(
        new Request("https://shop.test/k7x2qm4a", {
          method: "POST",
          headers: { "x-api-key": publicKey },
          body: "{}",
        }),
      );
      expect(r.status).toBe(401);
    }
    expect(fetchImpl).not.toHaveBeenCalled();
  });
  it("answers upstream trouble as a gateway instead of throwing", async () => {
    const failures: string[] = [];
    const request = (init: RequestInit = {}) =>
      new Request("https://shop.test/k7x2qm4a", {
        method: "POST",
        headers: browserKey,
        body: "{}",
        ...init,
      });
    const proxyWith = (fetchImpl: typeof fetch) =>
      createProxy({
        proxyKey,
        timeoutMs: 20,
        clientIp: () => "127.0.0.1",
        fetchImpl,
        onError: (failure) => failures.push(failure.kind),
      });
    // A body that never finishes still meets the deadline.
    const stalled = await proxyWith(
      async () => new Response(new ReadableStream({ start() {} })),
    )(request());
    expect(stalled.status).toBe(504);
    expect(await stalled.text()).toBe("Gateway timeout");
    const refused = await proxyWith(async () => {
      throw Object.assign(new TypeError("fetch failed"), {
        cause: Object.assign(new Error("connect"), { code: "ECONNREFUSED" }),
      });
    })(request());
    expect(refused.status).toBe(502);
    expect(await refused.text()).toBe("Bad gateway");
    for (const response of [stalled, refused]) {
      expect(response.headers.get("content-type")).toMatch(/^text\/plain/);
      expect(response.headers.get("cache-control")).toBe("no-store");
    }
    expect(failures).toEqual(["timeout", "upstream"]);

    // The visitor leaving cancels the upstream call and is not a failure.
    const visitor = new AbortController();
    let upstreamSignal: AbortSignal | undefined;
    const pending = proxyWith(
      (_url, init) =>
        new Promise<Response>(() => {
          upstreamSignal = init?.signal ?? undefined;
        }),
    )(request({ signal: visitor.signal }));
    await new Promise((resolve) => setTimeout(resolve, 5));
    visitor.abort();
    expect((await pending).status).toBe(499);
    expect(upstreamSignal?.aborted).toBe(true);
    expect(failures).toEqual(["timeout", "upstream"]);
  });

  it("handles the rejection of an async onError, which would end the process", async () => {
    // A promise's then, observed: an unhandled rejection would end the run.
    const then = vi.fn();
    const proxy = createProxy({
      proxyKey,
      clientIp: () => "127.0.0.1",
      fetchImpl: async () => {
        throw new TypeError("fetch failed");
      },
      onError: () => ({ then }) as unknown as void,
    });
    const response = await proxy(
      new Request("https://shop.test/k7x2qm4a", {
        method: "POST",
        headers: browserKey,
        body: "{}",
      }),
    );
    expect(response.status).toBe(502);
    expect(then).toHaveBeenCalledTimes(1);
    expect(then.mock.calls[0]![1]).toBeTypeOf("function");
  });

  it("caps upstream bodies at 4 MiB and never relays a truncated one", async () => {
    const MiB = 1_048_576;
    const proxyFor = (body: () => BodyInit) =>
      createProxy({
        proxyKey,
        clientIp: () => "127.0.0.1",
        fetchImpl: async () => new Response(body()),
        onError: () => {},
      });
    const request = () =>
      new Request("https://shop.test/k7x2qm4a", {
        method: "POST",
        headers: browserKey,
        body: "{}",
      });
    const exact = await proxyFor(() => new Uint8Array(4 * MiB))(request());
    expect(exact.status).toBe(200);
    expect((await exact.arrayBuffer()).byteLength).toBe(4 * MiB);
    const over = await proxyFor(() => new Uint8Array(4 * MiB + 1))(request());
    expect(over.status).toBe(502);
    // An upstream that dies mid-body must not reach the browser as a 200.
    const truncated = await proxyFor(
      () =>
        new ReadableStream({
          start(controller) {
            controller.enqueue(new TextEncoder().encode('{"request_id":'));
            controller.error(new Error("socket reset"));
          },
        }),
    )(request());
    expect(truncated.status).toBe(502);
  });

  it("accepts exactly one IP address from clientIp", async () => {
    const failures: string[] = [];
    const seen: (string | null)[] = [];
    const fetchImpl = vi.fn(async (_url: unknown, init?: RequestInit) => {
      seen.push(new Headers(init?.headers).get("x-fingerly-client-ip"));
      return Response.json({});
    });
    const send = (clientIp: () => unknown) =>
      createProxy({
        proxyKey,
        clientIp: clientIp as () => string,
        fetchImpl: fetchImpl as unknown as typeof fetch,
        onError: (failure) => failures.push(failure.message),
      })(
        new Request("https://shop.test/k7x2qm4a", {
          method: "POST",
          headers: browserKey,
          body: "{}",
        }),
      );
    for (const value of [
      null,
      undefined,
      "",
      "null",
      "203.0.113.1, 198.51.100.2",
      " 203.0.113.1",
      "fe80::1%en0",
      "unknown",
      42,
    ]) {
      const r = await send(() => value);
      expect(r.status).toBe(500);
      expect(await r.text()).toBe(
        "Proxy misconfigured: the client IP callback returned no valid address",
      );
    }
    const thrown = await send(() => {
      throw new Error("header missing");
    });
    expect(thrown.status).toBe(500);
    expect(fetchImpl).not.toHaveBeenCalled();
    // Once per process, however many requests repeat the mistake.
    expect(failures).toHaveLength(1);
    expect(failures[0]).toMatch(/client IP callback returned null/);

    for (const value of ["203.0.113.1", "2001:db8::1", "::ffff:203.0.113.9"])
      expect((await send(() => value)).status).toBe(200);
    expect(seen).toEqual(["203.0.113.1", "2001:db8::1", "203.0.113.9"]);
  });

  it("answers only the exact configured path", async () => {
    const fetchImpl = vi.fn(async () => Response.json({}));
    const proxy = createProxy({
      proxyKey,
      path: "/k7x2qm4a/",
      clientIp: () => "127.0.0.1",
      fetchImpl,
    });
    const status = async (path: string) =>
      (
        await proxy(
          new Request(`https://shop.test${path}`, {
            method: "POST",
            headers: browserKey,
            body: "{}",
          }),
        )
      ).status;
    expect(await status("/k7x2qm4a")).toBe(200);
    expect(await status("/k7x2qm4a?v=1")).toBe(200);
    for (const path of [
      "/k7x2qm4a/",
      "/k7x2qm4a//",
      "//k7x2qm4a",
      "/k7x2qm4a/x",
      "/k7x2qm4a/supplement",
      "/k7x2qm4a/events/req_1/supplement",
      "/k7x2qm4ax",
      "/K7X2QM4A",
      "/k7x2qm4%61",
      "/k7x2qm4a%2F",
      "/x/k7x2qm4a",
    ])
      expect(await status(path), path).toBe(404);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    for (const path of ["k7x2qm4a", "/", "/a/../b", "/a%2fb", "/a b", "/a?b"])
      expect(() =>
        createProxy({ proxyKey, path, clientIp: () => "127.0.0.1" }),
      ).toThrow(TypeError);
  });

  it("logs one line per failure to the console without a hook", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const proxy = createProxy({
      proxyKey,
      clientIp: () => "127.0.0.1",
      fetchImpl: async () => {
        throw new TypeError("fetch failed");
      },
    });
    const r = await proxy(
      new Request("https://shop.test/k7x2qm4a", {
        method: "POST",
        headers: browserKey,
        body: "{}",
      }),
    );
    expect(r.status).toBe(502);
    expect(errors).toHaveBeenCalledTimes(1);
    expect(errors.mock.calls[0]).toHaveLength(1);
    expect(String(errors.mock.calls[0]?.[0])).not.toContain("\n");
    expect(String(errors.mock.calls[0]?.[0])).not.toContain(key);
    errors.mockRestore();
  });

  it("enforces sanitize-and-restore, missing_origin gate, header allowlist, CORS, and verbatim raw bytes", async () => {
    const seen: { headers: Headers; rawBody: string }[] = [];
    const fetchImpl = vi.fn(async (_url: unknown, init?: RequestInit) => {
      const body = init?.body as Buffer | Uint8Array | undefined;
      seen.push({
        headers: new Headers(init?.headers),
        rawBody: body ? Buffer.from(body).toString("utf8") : "",
      });
      return new Response('{"request_id":"v3_ok"}', {
        status: 409,
        headers: {
          "content-type": "application/json",
          "x-request-id": "req-409",
          "ratelimit-limit": "50",
          "ratelimit-remaining": "49",
          "retry-after": "1",
          "fingerly-balance-micros": "999",
          "fingerly-ratelimit-scope": "org",
        },
      });
    });
    const proxy = createProxy({
      proxyKey,
      path: "/k7x2qm4a",
      allowedOrigins: ["https://app.shop.test"],
      clientIp: () => "203.0.113.42",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    // 1. Originless browser POST -> 400 missing_origin (never synthesizes x-fingerly-origin).
    const noOrigin = await proxy(
      new Request("https://shop.test/k7x2qm4a", {
        method: "POST",
        headers: {
          "x-api-key": "fly_pk_development_test",
          host: "shop.test",
          referer: "https://shop.test/checkout",
        },
        body: "{}",
      }),
    );
    expect(noOrigin.status).toBe(400);
    expect(noOrigin.headers.get("cache-control")).toBe("no-store");
    expect(await noOrigin.json()).toMatchObject({
      error: { code: "missing_origin", status: 400 },
    });
    expect(seen).toHaveLength(0);

    // 2. Invalid x-fingerly-sdk-platform values without Origin are discarded -> 400.
    for (const invalidPlatform of [
      "",
      "web",
      "iOS",
      "ANDROID",
      "ios/1",
      "ios, android",
      "unknown",
    ]) {
      const r = await proxy(
        new Request("https://shop.test/k7x2qm4a", {
          method: "POST",
          headers: {
            "x-api-key": "fly_pk_development_test",
            "x-fingerly-sdk-platform": invalidPlatform,
            "x-fingerly-origin": "https://forged.test",
            "x-fingerly-proxy-key": "fly_px_development_forged",
            "x-fingerly-client-ip": "1.2.3.4",
          },
          body: "{}",
        }),
      );
      expect(r.status, invalidPlatform).toBe(400);
      expect(r.headers.get("cache-control")).toBe("no-store");
    }
    expect(seen).toHaveLength(0);

    // 3. All 12 valid native/bridge platforms without Origin forward with NO x-fingerly-origin.
    const validPlatforms = [
      "ios",
      "android",
      "react-native",
      "react-native-ios",
      "react-native-android",
      "flutter",
      "flutter-ios",
      "flutter-android",
      "lynx-ios",
      "lynx-android",
      "capacitor",
      "kotlin-multiplatform",
    ];
    const rawPayload = '{"v":3,"signals":{"latency":142.50,"sci":1e-05}}';
    for (const platform of validPlatforms) {
      const r = await proxy(
        new Request("https://shop.test/k7x2qm4a", {
          method: "POST",
          headers: {
            "x-api-key": "fly_pk_development_test",
            "X-Fingerly-SDK-Platform": platform,
            "idempotency-key": "idem-native-v3-0001",
            "x-fingerly-origin": "https://forged.test",
            "x-fingerly-proxy-key": "fly_px_development_forged",
            "x-fingerly-client-ip": "1.2.3.4",
            "x-fingerly-edge-tls-version": "TLSv1.3",
            cookie: "sid=secret",
            authorization: "Bearer secret",
          },
          body: rawPayload,
        }),
      );
      expect(r.status, platform).toBe(409);
      expect(r.headers.get("retry-after")).toBe("1");
      expect(r.headers.get("cache-control")).toBe("no-store");
      const last = seen[seen.length - 1]!;
      expect(last.rawBody).toBe(rawPayload);
      expect(last.headers.get("x-fingerly-sdk-platform")).toBe(platform);
      expect(last.headers.get("x-fingerly-origin")).toBeNull();
      expect(last.headers.get("x-fingerly-proxy-key")).toBe(proxyKey);
      expect(last.headers.get("x-fingerly-client-ip")).toBe("203.0.113.42");
      expect(last.headers.get("x-fingerly-edge-tls-version")).toBeNull();
      expect(last.headers.get("idempotency-key")).toBe("idem-native-v3-0001");
      expect(last.headers.get("cookie")).toBeNull();
      expect(last.headers.get("authorization")).toBeNull();
    }

    // 4. Browser request forwards Sec-Fetch-*, Sec-CH-UA-*, strips forged x-fingerly-*, and honours CORS.
    const preflightRes = await proxy(
      new Request("https://shop.test/k7x2qm4a", {
        method: "OPTIONS",
        headers: { origin: "https://app.shop.test" },
      }),
    );
    expect(preflightRes.status).toBe(204);
    expect(preflightRes.headers.get("access-control-allow-origin")).toBe(
      "https://app.shop.test",
    );
    expect(preflightRes.headers.get("access-control-allow-headers")).toContain(
      "x-fingerly-sdk-platform",
    );
    expect(preflightRes.headers.get("access-control-expose-headers")).toContain(
      "retry-after",
    );

    const browserRes = await proxy(
      new Request("https://shop.test/k7x2qm4a", {
        method: "POST",
        headers: {
          "x-api-key": "fly_pk_development_test",
          origin: "https://app.shop.test",
          "idempotency-key": "idem-web-v3-00001",
          "sec-fetch-site": "same-site",
          "sec-fetch-mode": "cors",
          "sec-fetch-dest": "empty",
          "sec-ch-ua": '"Chromium";v="130"',
          "sec-ch-ua-mobile": "?0",
          "sec-ch-ua-platform": '"macOS"',
          "x-fingerly-sdk-platform": "web",
          "x-fingerly-client-ip": "9.9.9.9",
        },
        body: rawPayload,
      }),
    );
    expect(browserRes.status).toBe(409);
    expect(browserRes.headers.get("retry-after")).toBe("1");
    expect(browserRes.headers.get("access-control-allow-origin")).toBe(
      "https://app.shop.test",
    );
    expect(browserRes.headers.get("access-control-expose-headers")).toContain(
      "retry-after",
    );
    const forwarded = seen[seen.length - 1]!;
    expect(forwarded.rawBody).toBe(rawPayload);
    expect(forwarded.headers.get("x-fingerly-origin")).toBe(
      "https://app.shop.test",
    );
    expect(forwarded.headers.get("x-fingerly-sdk-platform")).toBeNull();
    expect(forwarded.headers.get("x-fingerly-client-ip")).toBe("203.0.113.42");
    expect(forwarded.headers.get("sec-fetch-site")).toBe("same-site");
    expect(forwarded.headers.get("sec-fetch-mode")).toBe("cors");
    expect(forwarded.headers.get("sec-fetch-dest")).toBe("empty");
    expect(forwarded.headers.get("sec-ch-ua")).toBe('"Chromium";v="130"');
    expect(forwarded.headers.get("sec-ch-ua-mobile")).toBe("?0");
    expect(forwarded.headers.get("sec-ch-ua-platform")).toBe('"macOS"');

    // 5. Subpaths (/supplement) return 404 with Cache-Control: no-store.
    const supplement = await proxy(
      new Request("https://shop.test/k7x2qm4a/supplement", {
        method: "POST",
        headers: browserKey,
        body: rawPayload,
      }),
    );
    expect(supplement.status).toBe(404);
    expect(supplement.headers.get("cache-control")).toBe("no-store");
  });

  it("forwards the Web Bot Auth headers unchanged and drops one over 4096 bytes", async () => {
    const seen: Headers[] = [];
    const fetchImpl = vi.fn(async (_url: unknown, init?: RequestInit) => {
      seen.push(new Headers(init?.headers));
      return new Response('{"request_id":"r"}', {
        status: 200,
        headers: {
          "content-type": "application/json",
          "x-request-id": "req-1",
          "fingerly-balance-micros": "999",
        },
      });
    });
    const proxy = createProxy({
      proxyKey,
      path: "/k7x2qm4a",
      allowedOrigins: ["https://app.shop.test"],
      clientIp: () => "203.0.113.42",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });
    const signed = {
      signature: "sig1=:dGVzdC1zaWduYXR1cmU=:",
      "signature-input":
        'sig1=("@authority" "signature-agent");created=1735689600;keyid="k1";alg="ed25519";tag="web-bot-auth"',
      "signature-agent": '"https://chatgpt.com"',
    };
    const post = (extra: Record<string, string>) =>
      proxy(
        new Request("https://shop.test/k7x2qm4a", {
          method: "POST",
          headers: {
            "x-api-key": "fly_pk_development_test",
            origin: "https://app.shop.test",
            host: "shop.test",
            "x-custom-token": "app-header",
            ...signed,
            ...extra,
          },
          body: "{}",
        }),
      );

    const res = await post({});
    expect(res.status).toBe(200);
    expect(res.headers.get("x-request-id")).toBe("req-1");
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("fingerly-balance-micros")).toBeNull();
    const sent = seen[0]!;
    expect(sent.get("signature")).toBe(signed.signature);
    expect(sent.get("signature-input")).toBe(signed["signature-input"]);
    expect(sent.get("signature-agent")).toBe(signed["signature-agent"]);
    expect(sent.get("x-fingerly-host")).toBe("shop.test");
    expect(sent.get("x-custom-token")).toBeNull();

    const atCap = `"https://${"a".repeat(4096 - 10)}"`;
    expect(atCap).toHaveLength(4096);
    const capped = await post({
      signature: `sig1=:${"A".repeat(4097)}:`,
      "signature-agent": atCap,
    });
    expect(capped.status).toBe(200);
    const cappedSent = seen[1]!;
    expect(cappedSent.get("signature")).toBeNull();
    expect(cappedSent.get("signature-input")).toBe(signed["signature-input"]);
    expect(cappedSent.get("signature-agent")).toBe(atCap);

    const preflight = await proxy(
      new Request("https://shop.test/k7x2qm4a", {
        method: "OPTIONS",
        headers: { origin: "https://app.shop.test" },
      }),
    );
    expect(preflight.headers.get("access-control-allow-headers")).toBe(
      "content-type, x-api-key, idempotency-key, x-fingerly-sdk-platform",
    );
  });
});

describe("webhook malformed input", () => {
  it("rejects missing/noncanonical timestamps, tampering and invalid tolerance", () => {
    for (const timestamp of [
      null,
      undefined,
      "",
      " ",
      "1.5",
      "-1",
      "0x10",
      "Infinity",
    ])
      expect(
        verifyWebhook({
          secret: "secret",
          payload: "{}",
          timestamp,
          signature: "sha256=" + "0".repeat(64),
        }),
      ).toBe(false);
    expect(
      verifyWebhook({
        secret: "secret",
        payload: "{}",
        timestamp: "1",
        signature: "sha256=" + "0".repeat(64),
        toleranceSeconds: NaN,
      }),
    ).toBe(false);
  });
});
