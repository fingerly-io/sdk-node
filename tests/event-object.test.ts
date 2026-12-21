import { describe, expect, expectTypeOf, it } from "vitest";
import {
  Anonymity,
  CheckReason,
  CheckResult,
  Confidence,
  EventState,
  RefusalReason,
  Signal,
  StateReason,
  WebhookEventType,
  load,
  parseWebhook,
  type EventFiredSignal,
  type EventObject,
  type EventSignalGroup,
  type EventSignals,
  type SignalName,
  type WebhookEvent,
} from "../src/index.js";
import { SIGNAL_GROUPS } from "../src/decode.js";
import { body, eventRead, fixtures } from "./fixtures.js";

/** Reads `event` through `events.get`, as the API would answer it. */
async function read(event: unknown): Promise<EventObject> {
  const client = load({
    secretKey: "fly_sk_development_contract",
    fetchImpl: async () => Response.json(eventRead(event as EventObject)),
  });
  return (await client.events.get("id")).event;
}

/** The keys an object type names, without its index signature. */
type NamedKeys<T> = keyof {
  [K in keyof T as string extends K ? never : K]: T[K];
};

describe("signals", () => {
  it("names exactly the contract's 36 groups", () => {
    expect([...SIGNAL_GROUPS].sort()).toEqual([...fixtures.groups].sort());
    expect(SIGNAL_GROUPS).toHaveLength(36);
    expectTypeOf<NamedKeys<EventSignals>>().toEqualTypeOf<
      (typeof SIGNAL_GROUPS)[number]
    >();
  });

  it("reads each group's result, confidence, reason and fired signals", async () => {
    const event = await read(body("event_web"));
    const signals = event.signals!;
    for (const group of SIGNAL_GROUPS) expect(signals[group]).not.toBeNull();
    expect(signals.bot).toEqual({
      result: CheckResult.Found,
      confidence: Confidence.Medium,
      partial: false,
      reason: null,
      fired: [
        {
          signal: Signal.Automation,
          weight: 12,
          confidence: Confidence.Medium,
        },
      ],
    });
    expect(signals.vpn?.result).toBe(CheckResult.NotFound);
    expect(signals.rooted_device).toMatchObject({
      result: CheckResult.NotChecked,
      reason: CheckReason.NotSupported,
      fired: [],
    });
    expect(event.risk?.score).toBe(
      Object.values(signals)
        .flatMap((group) => group?.fired ?? [])
        .reduce((sum, fired) => sum + fired.weight, 0),
    );
  });

  it("names the instrumentation group and signal, also on an event stored under the old names", async () => {
    const event = await read(body("event_stored_old_names"));
    expect(event.signals?.instrumentation_detected?.fired[0]?.signal).toBe(
      Signal.Instrumentation,
    );
    expect(Object.values(Signal)).not.toContain("frida");
    expect(Object.values(Signal)).not.toContain("frida_detected");
    expect(Signal.InstrumentationDetected).toBe("instrumentation_detected");
  });

  it("reads a group the event did not record as null", async () => {
    const before = await read(body("event_before_checks"));
    for (const group of SIGNAL_GROUPS)
      expect(before.signals![group]).toBeNull();
    const outside = await read(body("event_outside_platform"));
    expect(outside.signals?.ios_simulator).toBeNull();
    expect(outside.signals?.device_farm?.partial).toBe(true);
  });

  it("reads an unscored event with null risk and signals", async () => {
    const event = await read(body("event_unscored"));
    expect(event.risk).toBeNull();
    expect(event.signals).toBeNull();
  });

  it("keeps a __proto__ group key as data", async () => {
    const raw = JSON.stringify(eventRead(body("event_web"))).replace(
      '"signals":{',
      '"signals":{"__proto__":null,',
    );
    const client = load({
      secretKey: "fly_sk_development_contract",
      fetchImpl: async () =>
        new Response(raw, { headers: { "content-type": "application/json" } }),
    });
    const signals = (await client.events.get("id")).event.signals!;
    expect(Object.getPrototypeOf(signals)).toBe(Object.prototype);
    expect(Object.prototype.hasOwnProperty.call(signals, "__proto__")).toBe(
      true,
    );
    expect(signals.bot?.result).toBe(CheckResult.Found);
  });

  it("refuses a malformed group, named or not", async () => {
    for (const entry of [
      "found",
      { result: "found" },
      { ...body("event_web").signals.bot, fired: null },
      { ...body("event_web").signals.bot, partial: "no" },
      {
        ...body("event_web").signals.bot,
        fired: [{ signal: "automation", weight: "12", confidence: null }],
      },
    ])
      for (const group of ["bot", "future_group"]) {
        const event = body("event_web");
        event.signals[group] = entry;
        await expect(read(event)).rejects.toMatchObject({
          code: "invalid_response",
        });
      }
  });

  it("types groups and their values open", () => {
    expectTypeOf<EventSignalGroup["result"]>().toEqualTypeOf<
      CheckResult | (string & {})
    >();
    expectTypeOf<EventSignalGroup["reason"]>().toEqualTypeOf<
      CheckReason | (string & {}) | null
    >();
    expectTypeOf<EventFiredSignal["signal"]>().toEqualTypeOf<SignalName>();
    expectTypeOf<
      EventSignals["vpn"]
    >().toEqualTypeOf<EventSignalGroup | null>();
    expectTypeOf<EventSignals["new_group"]>().toEqualTypeOf<
      EventSignalGroup | null | undefined
    >();
  });
});

describe("the rest of the event object", () => {
  it("reads visitor, device, network and velocity", async () => {
    const event = await read(body("event_web"));
    expect(event.visitor).toMatchObject({
      identifiable: true,
      is_new: false,
      confidence: 96,
      ai: null,
    });
    expect(event.device.agent?.name).toBe("Chrome");
    expect(event.network?.asn?.number).toBe(64502);
    expect(event.velocity?.minutes_5.events).toBeTypeOf("number");
  });

  it("reads an unavailable event with its state reason", async () => {
    const event = await read(body("event_unavailable"));
    expect(event.state).toBe(EventState.Unavailable);
    expect(Object.values(StateReason)).toContain(event.state_reason);
    expect(event.network?.anonymity).toBeNull();
  });

  it("reads an unidentifiable visitor with no id", async () => {
    const event = await read(body("event_unidentifiable"));
    expect(event.visitor.identifiable).toBe(false);
    expect(event.visitor.id).toBeNull();
    expect(event.visitor.confidence).toBe(0);
  });

  it("reads none as the anonymity of an ordinary address", async () => {
    const event = await read(body("forward_compat"));
    expect(event.network?.anonymity).toBe(Anonymity.None);
  });

  it("reads an event with no address, page or counts", async () => {
    expect((await read(body("event_no_address"))).network).toBeNull();
    expect((await read(body("event_no_page"))).page).toBeNull();
    const notCounted = await read(body("event_not_counted"));
    expect(
      notCounted.velocity === null ||
        notCounted.velocity.minutes_5.events === null,
    ).toBe(true);
  });

  it("reads a velocity window count as null when it was not counted", async () => {
    const event = body("event_web");
    event.velocity.hours_24.distinct_countries = null;
    expect(
      (await read(event)).velocity?.hours_24.distinct_countries,
    ).toBeNull();
    event.velocity.hours_24.distinct_countries = -1;
    await expect(read(event)).rejects.toMatchObject({
      code: "invalid_response",
    });
  });
});

describe("parseWebhook", () => {
  const completed = body("webhook_completed");
  const suspect = body("webhook_suspect");
  const refused = body("webhook_refused");

  it("types data by the delivery's type", () => {
    const delivery = parseWebhook(JSON.stringify(completed));
    expect(delivery.type).toBe(WebhookEventType.IdentificationCompleted);
    if (delivery.type === WebhookEventType.IdentificationCompleted)
      expect(delivery.data.visitor.id).toBe(completed.data.visitor.id);

    const flagged = parseWebhook(JSON.stringify(suspect));
    if (flagged.type === WebhookEventType.VisitorSuspect)
      expect(flagged.data.risk?.score).toBe(suspect.data.risk.score);
    else expect.unreachable();

    const refusal = parseWebhook(
      new TextEncoder().encode(JSON.stringify(refused)),
    );
    if (refusal.type === WebhookEventType.IdentificationRefused) {
      expect(refusal.data.reason).toBe(RefusalReason.RateLimited);
      expect(refusal.data.retry_after_seconds).toBe(1);
    } else expect.unreachable();
  });

  it("passes the parsed data of any other type on", () => {
    for (const type of [
      WebhookEventType.BillingStatusChanged,
      "not_yet.a_type",
    ]) {
      const delivery = parseWebhook(
        JSON.stringify({ ...refused, type, data: { anything: [1, 2] } }),
      );
      expect(delivery.type).toBe(type);
      expect(delivery.data).toEqual({ anything: [1, 2] });
    }
  });

  it("refuses a body that is not a delivery, or data that is not its type's", () => {
    const { visitor: _visitor, ...noVisitor } = completed.data;
    for (const payload of [
      "",
      "not json",
      "null",
      "[]",
      JSON.stringify({ ...completed, id: undefined }),
      JSON.stringify({ ...completed, data: noVisitor }),
      JSON.stringify({ ...completed, data: refused.data }),
      JSON.stringify({ ...refused, data: completed.data }),
      JSON.stringify({ ...refused, type: "billing.status_changed", data: 7 }),
      new Uint8Array([0xff, 0xfe]),
    ])
      expect(() => parseWebhook(payload)).toThrow(TypeError);
  });

  it("narrows data through a switch on type", () => {
    const handled = (delivery: WebhookEvent): string => {
      switch (delivery.type) {
        case WebhookEventType.IdentificationCompleted:
        case WebhookEventType.VisitorSuspect:
          return delivery.data.request_id;
        case WebhookEventType.IdentificationRefused:
          return delivery.data.reason;
        default:
          return String(Object.keys(delivery.data).length);
      }
    };
    expect(handled(parseWebhook(JSON.stringify(refused)))).toBe(
      RefusalReason.RateLimited,
    );
  });
});
