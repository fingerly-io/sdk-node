import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { Fingerly, EventsClient, FingerlyProxy, load } from "../src/index.js";
import { eventObject, eventRead } from "./fixtures.js";

const secretKey = "fly_sk_development_test";

/** One body that is a usable event read, event list and sightings answer. */
const everyAnswer = JSON.stringify({
  ...eventRead(),
  rows: [],
  page: 1,
  page_size: 50,
  rules_version: "r",
  items: [],
});

describe("Fingerly class API", () => {
  it("composes an events client and keeps load compatible", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response(
          JSON.stringify(eventRead(eventObject({ request_id: "request-1" }))),
        ),
      );
    const client = new Fingerly({ secretKey, fetchImpl });
    expect(client.events).toBeInstanceOf(EventsClient);
    expect(await client.events.get("request-1")).toMatchObject({
      event: { request_id: "request-1" },
    });
    expect(fetchImpl.mock.calls[0]?.[0]).toBe(
      "https://api.fingerly.io/api/v1/events/request-1",
    );
    expect(load({ secretKey })).toBeInstanceOf(Fingerly);
  });

  it("keeps every read out of a framework's fetch cache", async () => {
    const client = new Fingerly({ secretKey });
    // A framework patches fetch after the module that made the client loaded.
    const patched = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(everyAnswer));
    vi.stubGlobal("fetch", patched);
    try {
      await client.events.list();
    } finally {
      vi.unstubAllGlobals();
    }
    expect(patched.mock.calls[0]?.[1]?.cache).toBe("no-store");
  });

  it("does not wrap Next.js's dynamic-rendering signal", async () => {
    const signal = Object.assign(new Error("Dynamic server usage"), {
      digest: "DYNAMIC_SERVER_USAGE",
    });
    const client = new Fingerly({
      secretKey,
      fetchImpl: vi.fn<typeof fetch>().mockRejectedValue(signal),
    });
    await expect(client.events.list()).rejects.toBe(signal);
  });

  it("verifies raw webhook bytes through the static API", () => {
    const secret = "whsec_test";
    const payload = Buffer.from('{"action":"checkout"}');
    const timestamp = "1789646400";
    const signature =
      "sha256=" +
      createHmac("sha256", secret)
        .update(timestamp + ".")
        .update(payload)
        .digest("hex");
    const options = {
      secret,
      payload,
      timestamp,
      signature,
      now: new Date(Number(timestamp) * 1000),
    };
    expect(Fingerly.verifyWebhook(options)).toBe(true);
    expect(
      Fingerly.verifyWebhook({ ...options, payload: Buffer.from("{}") }),
    ).toBe(false);
    expect(Fingerly.verifyWebhook({ ...options, now: new Date(NaN) })).toBe(
      false,
    );
  });

  it("creates bound proxy handlers for framework callbacks", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockImplementation(async () => new Response("{}"));
    const options = {
      proxyKey: "fly_px_development_test",
      clientIp: () => "203.0.113.1",
      fetchImpl,
    };
    const request = () =>
      new Request("https://shop.test/k7x2qm4a", {
        method: "POST",
        headers: {
          "x-api-key": "fly_pk_development_test",
          origin: "https://shop.test",
        },
        body: "{}",
      });
    const { handle } = new FingerlyProxy(options);
    expect((await handle(request())).status).toBe(200);
    expect((await Fingerly.createProxy(options)(request())).status).toBe(200);
    expect(fetchImpl.mock.calls[0]?.[1]?.headers).toBeInstanceOf(Headers);
  });
});

describe("API version configuration", () => {
  it("uses the constructor version for every event request", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockImplementation(async () => new Response(everyAnswer));
    const client = new Fingerly({ secretKey, apiVersion: "v2", fetchImpl });
    await client.events.get("request-1");
    await client.events.list({ limit: 10 });
    expect(fetchImpl.mock.calls.map(([url]) => url)).toEqual([
      "https://api.fingerly.io/api/v2/events/request-1",
      "https://api.fingerly.io/api/v2/events?limit=10",
    ]);
  });

  it("names itself fingerly-node and its version on every call", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockImplementation(async () => new Response(everyAnswer));
    const client = new Fingerly({ secretKey, fetchImpl });
    await client.events.get("request-1");
    await client.events.list();
    await client.agents.sightings([]);
    const { version } = JSON.parse(
      readFileSync(new URL("../package.json", import.meta.url), "utf8"),
    ) as { version: string };
    expect(
      fetchImpl.mock.calls.map(
        ([, init]) => (init?.headers as Record<string, string>)["user-agent"],
      ),
    ).toEqual(Array(3).fill(`fingerly-node/${version}`));
  });

  it.each(["", "1", "v0", "v1/../v2", "v2?key=value", "v2#fragment", "v2\n"])(
    "rejects an invalid version %j before networking",
    (apiVersion) => {
      const fetchImpl = vi.fn<typeof fetch>();
      expect(() => new Fingerly({ secretKey, apiVersion, fetchImpl })).toThrow(
        TypeError,
      );
      expect(fetchImpl).not.toHaveBeenCalled();
    },
  );

  it("forwards to the configured version's ingest URL", async () => {
    const fetchImpl = vi
      .fn<typeof fetch>()
      .mockImplementation(async () => new Response("{}"));
    const proxy = Fingerly.createProxy({
      proxyKey: "fly_px_development_test",
      apiVersion: "v2",
      clientIp: () => "203.0.113.1",
      fetchImpl,
    });
    const request = () =>
      new Request("https://shop.test/k7x2qm4a", {
        method: "POST",
        headers: {
          "x-api-key": "fly_pk_development_test",
          origin: "https://shop.test",
        },
        body: "{}",
      });
    expect((await proxy(request())).status).toBe(200);
    expect(fetchImpl.mock.calls.map(([url]) => url)).toEqual([
      "https://api.fingerly.io/api/v2/ingest",
    ]);
  });
});
