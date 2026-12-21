import { readFileSync } from "node:fs";
import { describe, expect, expectTypeOf, it } from "vitest";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import type { components } from "../src/generated/contract.js";
import {
  AIAgentId,
  AIProvider,
  CheckResult,
  Signal,
  load,
  parseWebhook,
  verifyWebhook,
  type AgentSightingsResponse,
  type Attestation,
  type EventAI,
  type EventList,
  type EventObject,
  type EventRead,
  type EventSignals,
  type Refusal,
  type WebhookEvent,
} from "../src/index.js";
import { acceptEventObject } from "../src/decode.js";
import { body, eventObject, eventRead, fixtures } from "./fixtures.js";

const spec = JSON.parse(
  readFileSync(new URL("../contract/openapi.json", import.meta.url), "utf8"),
);
const ajv = new Ajv2020({ strict: false });
addFormats(ajv);
ajv.addSchema(withNullGroups(spec), "fingerly");

/**
 * A group is null when the event did not record it (ADR 0037, and the
 * server's own event_before_checks and event_outside_platform fixtures),
 * where the document writes each group as never null. The copy validated
 * against lets a group be null, as the SDK's types do.
 */
function withNullGroups(document: typeof spec): typeof spec {
  const copy = structuredClone(document);
  const signals = copy.components.schemas.EventSignals;
  const group = { $ref: "#/components/schemas/EventSignalGroup" };
  const nullable = { anyOf: [group, { type: "null" }] };
  for (const key of Object.keys(signals.properties))
    signals.properties[key] = nullable;
  signals.additionalProperties = nullable;
  return copy;
}

/** A client whose every read answers `answer`. */
const answering = (answer: unknown, status = 200) =>
  load({
    secretKey: "fly_sk_development_contract",
    fetchImpl: async () => Response.json(answer, { status }),
  });

/** The OpenAPI schema a fixture's body is checked against. */
function schemaOf(fixture: { schema: string; body: { type?: string } }) {
  if (fixture.schema === "WebhookEnvelope")
    return fixture.body.type === "identification.refused"
      ? "WebhookRefusedOut"
      : "WebhookEventOut";
  return fixture.schema;
}

/**
 * Answers the server SDK has no model for: the client contract of
 * `/identify` and `/ingest`, which the proxy passes through unread, and the
 * flat answer only client SDKs fall back to.
 */
const PASSED_THROUGH = new Set(["IdentifyOut", "IdentifyLegacyFlat"]);

describe("server-owned contract fixtures", () => {
  it("is the grouped contract, schema 2", () => {
    expect(fixtures.schema).toBe(2);
  });

  for (const fixture of fixtures.responses)
    it(`reads ${fixture.name} (${fixture.schema})`, async () => {
      // forward_compat carries a value no enum lists yet, on purpose; the
      // legacy flat answer is not in the public document.
      if (
        fixture.name !== "forward_compat" &&
        fixture.schema !== "IdentifyLegacyFlat"
      ) {
        const validate = ajv.compile({
          $ref: `fingerly#/components/schemas/${schemaOf(fixture)}`,
        });
        expect(validate(fixture.body), JSON.stringify(validate.errors)).toBe(
          true,
        );
      }

      switch (fixture.schema) {
        case "ErrorResponse":
          await expect(
            answering(fixture.body, fixture.status).events.get("id"),
          ).rejects.toMatchObject({
            status: fixture.status,
            code: fixture.body.error.code,
          });
          break;
        case "EventReadOut": {
          const read: EventRead = await answering(fixture.body).events.get(
            "id",
          );
          expect(read).toEqual(fixture.body);
          break;
        }
        case "EventListOut": {
          const page: EventList = await answering(fixture.body).events.list();
          expect(page).toEqual(fixture.body);
          break;
        }
        case "EventObject": {
          const read = await answering(eventRead(fixture.body)).events.get(
            "id",
          );
          const event: EventObject = read.event;
          expect(event).toEqual(fixture.body);
          const delivery = parseWebhook(
            JSON.stringify({
              id: "evt",
              type: "identification.completed",
              version: 1,
              organization_id: "org",
              environment: "live",
              created_at: "2026-09-17T12:00:00Z",
              data: fixture.body,
            }),
          );
          expect(delivery.data).toEqual(fixture.body);
          break;
        }
        case "WebhookEnvelope": {
          const delivery: WebhookEvent = parseWebhook(
            JSON.stringify(fixture.body),
          );
          expect(delivery).toEqual(fixture.body);
          break;
        }
        case "IdentifyBackendOut":
          // The backend answer carries the same event object, or null on a
          // replay of a record that holds none.
          if (fixture.body.event !== null)
            expect(acceptEventObject(fixture.body.event)).toBe(true);
          else expect(fixture.body.duplicate).toBe(true);
          break;
        case "AgentSightingsOut": {
          const answer: AgentSightingsResponse = await answering(
            fixture.body,
          ).agents.sightings([{ user_agent: "", client_ip: "198.51.100.1" }]);
          expect(answer).toEqual(fixture.body);
          break;
        }
        default:
          expect(PASSED_THROUGH.has(fixture.schema)).toBe(true);
          expect(typeof fixture.body.request_id).toBe("string");
      }
    });

  for (const fixture of fixtures.webhooks)
    it(`verifies server signing fixture ${fixture.name}`, () => {
      expect(
        verifyWebhook({
          secret: fixture.secret,
          payload: fixture.payload,
          timestamp: fixture.timestamp,
          signature: fixture.signature,
          now: new Date(Number(fixture.timestamp) * 1000),
        }),
      ).toBe(fixture.valid);
    });

  it("rejects a stale server signing fixture", () => {
    const fixture = fixtures.webhooks[0]!;
    expect(
      verifyWebhook({
        ...fixture,
        now: new Date((Number(fixture.timestamp) + 301) * 1000),
      }),
    ).toBe(false);
  });
});

describe("forward compatibility", () => {
  it("keeps an unknown key, an unknown group and an unknown enum value", async () => {
    const future = body("forward_compat");
    const { event } = await answering(eventRead(future)).events.get("id");
    expect((event as unknown as Record<string, unknown>).future_key).toEqual({
      added: "later",
    });
    expect(event.visitor.kind).toBe("future_kind");
    const group = event.signals?.["future_group"];
    expect(group?.result).toBe(CheckResult.Found);
    expect(group?.fired).toEqual([
      { signal: "future_signal", weight: 0, confidence: "high" },
    ]);
    expect(Object.keys(event.signals!)).toContain("future_group");
  });
});

describe("the event object's types", () => {
  it("accept every answer the generated contract types describe", () => {
    expectTypeOf<
      components["schemas"]["EventObject"]
    >().toMatchTypeOf<EventObject>();
    expectTypeOf<
      components["schemas"]["EventListOut"]
    >().toMatchTypeOf<EventList>();
    expectTypeOf<components["schemas"]["Refusal"]>().toMatchTypeOf<Refusal>();
    expectTypeOf<
      components["schemas"]["EventSignals"]
    >().toMatchTypeOf<EventSignals>();
    expectTypeOf<components["schemas"]["EventAI"]>().toMatchTypeOf<EventAI>();
  });

  it("list every required key of the contract's event components", () => {
    const event = eventObject();
    const sample: Record<string, unknown> = {
      EventObject: event,
      EventVisitor: event.visitor,
      EventRisk: event.risk,
      EventDevice: event.device,
      EventDeviceAgent: event.device.agent,
      EventSDK: event.sdk,
      EventNetwork: event.network,
      EventASN: event.network?.asn,
      EventLocation: event.network?.location,
      EventPage: event.page,
      EventVelocity: event.velocity,
      EventVelocityWindow: event.velocity?.minutes_5,
      EventSignals: event.signals,
      EventSignalGroup: event.signals?.bot,
      EventAI: body("event_unidentifiable").visitor.ai,
      Refusal: body("webhook_refused").data,
    };
    for (const [name, value] of Object.entries(sample))
      expect(Object.keys(value as object).sort(), name).toEqual(
        [...spec.components.schemas[name].required].sort(),
      );
  });
});

describe("named values against the contract", () => {
  const schemas = spec.components.schemas;
  const values = (schema: string, property: string) =>
    (schemas[schema].properties[property].enum as Array<string | null>).filter(
      (value) => value !== null,
    );

  it("AIAgentId equals the contract's agent identifiers, in order", () => {
    expect(Object.values(AIAgentId)).toEqual(
      schemas.AIAgentOut.properties.id.enum,
    );
    expect(Object.values(AIAgentId)).toEqual(values("EventAI", "id"));
  });

  it("AIProvider equals the contract's provider identifiers, in order", () => {
    expect(Object.values(AIProvider)).toEqual(
      schemas.AIAgentOut.properties.provider.enum,
    );
    expect(Object.values(AIProvider)).toEqual(values("EventAI", "provider"));
  });

  it("the events filters take the same identifiers", () => {
    const params = spec.paths["/api/v1/events"].get.parameters;
    const filter = (name: string) =>
      params.find((p: { name: string }) => p.name === name).schema.enum;
    expect(filter("ai_agent")).toEqual(Object.values(AIAgentId));
    expect(filter("ai_provider")).toEqual(Object.values(AIProvider));
  });

  it("Signal names every fired signal and every group the contract lists", () => {
    const signals: string[] = Object.values(Signal);
    for (const signal of values("EventFiredSignal", "signal"))
      expect(signals, signal).toContain(signal);
    for (const group of schemas.EventSignals.required)
      expect(signals, group).toContain(group);
  });
});

describe("the archived document", () => {
  it("is read beside the event, as the archive answered it", async () => {
    const archived = body("event_read_archived");
    const read = await answering(archived).events.get("id");
    expect(read.has_document).toBe(true);
    expect(read.consumed_at).toBe(archived.consumed_at);
    expect(read.document?.ip_network).toBe("203.0.113.0/24");
  });

  it("decodes attestation and the archived triggers", async () => {
    const attestation: Attestation = {
      state: "not_attested",
      platform: "ios",
      status: "absent",
      attest_skipped: "timeout",
      downgrade: true,
    };
    const archived: EventRead = {
      ...eventRead(body("event_ios")),
      has_document: true,
      document: {
        schema: 1,
        request_id: "0199a963-e400-7000-8000-000000000098",
        occurred_at: "2026-09-17T12:00:00Z",
        sdk: { platform: "ios", version: "1.0.0" },
        risk: {
          platform: "ios",
          score: 30,
          level: "high",
          threshold: 20,
          source: "default",
          triggers: [{ signal: Signal.AttestationDowngrade, weight: 30 }],
        },
        attestation,
      },
    };
    const read = await answering(archived).events.get("id");
    expect(read.document?.attestation?.attest_skipped).toBe("timeout");
    expect(read.document?.attestation?.downgrade).toBe(true);
    expect(read.document?.risk?.triggers[0]?.signal).toBe(
      Signal.AttestationDowngrade,
    );
  });
});
