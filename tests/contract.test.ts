import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import {
  AIAgentId,
  AIProvider,
  AIPurpose,
  AIRuntime,
  AIVerificationMethod,
  AIVerificationResult,
  VisitorKind,
  load,
  verifyWebhook,
  type AIAgent,
  type AgentSightingsResponse,
  type Attestation,
  type Event,
  type EventDocument,
  type EventPage,
  type SignalName,
} from "../src/index.js";
const spec = JSON.parse(
  readFileSync(new URL("../contract/openapi.json", import.meta.url), "utf8"),
);
const fixtures = JSON.parse(
  readFileSync(new URL("../contract/fixtures.json", import.meta.url), "utf8"),
);
const ajv = new Ajv2020({ strict: false });
addFormats(ajv);
ajv.addSchema(spec, "fingerly");

describe("AI agent constants", () => {
  const ai = spec.components.schemas.AIAgentOut.properties;

  it("AIAgentId equals the contract's agent identifiers, in order", () => {
    expect(Object.values(AIAgentId)).toEqual(ai.id.enum);
  });

  it("AIProvider equals the contract's provider identifiers, in order", () => {
    expect(Object.values(AIProvider)).toEqual(ai.provider.enum);
  });

  it("the events filters take the same identifiers", () => {
    const params = spec.paths["/api/v1/events"].get.parameters;
    const values = (name: string) =>
      params.find((p: { name: string }) => p.name === name).schema.enum;
    expect(values("ai_agent")).toEqual(Object.values(AIAgentId));
    expect(values("ai_provider")).toEqual(Object.values(AIProvider));
  });
});

describe("server-owned contract fixtures", () => {
  for (const fixture of fixtures.responses)
    it(`validates ${fixture.name} against the public schema`, async () => {
      const validate = ajv.compile({
        $ref: `fingerly#/components/schemas/${fixture.schema}`,
      });
      expect(validate(fixture.body), JSON.stringify(validate.errors)).toBe(
        true,
      );
      const client = load({
        secretKey: "fly_sk_development_contract",
        fetchImpl: async () =>
          Response.json(fixture.body, { status: fixture.status }),
      });
      if (fixture.status !== 200)
        await expect(client.events.get("id")).rejects.toMatchObject({
          status: fixture.status,
          code: fixture.body.error.code,
        });
      else if (fixture.schema === "SDKEventsOut") {
        const page: EventPage = await client.events.list();
        expect(page).toEqual(fixture.body);
      } else if (fixture.schema === "AgentSightingsOut") {
        const answer: AgentSightingsResponse = await client.agents.sightings([
          { user_agent: "", client_ip: "198.51.100.1" },
        ]);
        expect(answer).toEqual(fixture.body);
      } else {
        const event: Event = await client.events.get("id");
        expect(event).toEqual(fixture.body);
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
    const fixture = fixtures.webhooks[0];
    expect(
      verifyWebhook({
        ...fixture,
        now: new Date((Number(fixture.timestamp) + 301) * 1000),
      }),
    ).toBe(false);
  });
  it("matches the v3 OpenAPI contract and decodes v3 signals, attestation, and empty visitor_id", async () => {
    expect(
      spec.paths["/api/v1/events/{request_id}/supplement"],
    ).toBeUndefined();
    expect(spec.components.schemas.SupplementOut).toBeUndefined();
    expect(spec.components.schemas.AttestEnvelope).toBeDefined();

    const v3Signals: SignalName[] = [
      "attestation_failed",
      "attestation_downgrade",
      "device_inconsistent",
      "report_incomplete",
      "probe_errors",
      "fetch_metadata_missing",
      "web_ticket_missing",
      "web_ticket_invalid",
      "tampering",
      "custom_root_ca",
      "secondary_user_profile",
    ];
    // Each event trigger is one raw signal with the group it was scored under.
    const v3Triggers: Array<{ signal: SignalName; group: SignalName }> = [
      { signal: "attestation_failed", group: "attestation_failed" },
      { signal: "device_inconsistent", group: "device_inconsistent" },
      { signal: "report_incomplete", group: "report_incomplete" },
      { signal: "fetch_metadata_missing", group: "bot" },
      { signal: "tampering", group: "browser_tampering" },
      { signal: "custom_root_ca", group: "custom_root_ca" },
      { signal: "secondary_user_profile", group: "secondary_user_profile" },
    ];
    const attestation: Attestation = {
      state: "attested",
      platform: "android",
      status: "verified",
      attestation_security_level: "strongbox",
      revocation_checked: true,
      package_bound: true,
      signer_bound: true,
    };
    const document: EventDocument = {
      schema: 1,
      request_id: "0199a963-e400-7000-8000-000000000099",
      occurred_at: "2026-09-17T12:00:00Z",
      sdk: { platform: "android", version: "0.3.0" },
      ip_network: "203.0.113.0/24",
      risk: {
        platform: "android",
        score: 25,
        level: "high",
        threshold: 20,
        source: "default",
        triggers: v3Signals.map((signal) => ({ signal, weight: 4 })),
      },
      attestation,
    };
    const payload: Event = {
      request_id: "0199a963-e400-7000-8000-000000000099",
      project_id: "0199a963-e400-7000-8000-0000000000a1",
      visitor_id: "",
      occurred_at: "2026-09-17T12:00:00Z",
      state: "enriched",
      environment: "development",
      platform: "android",
      sdk_platform: "android",
      sdk_version: "0.3.0",
      suspect_score: 25,
      suspect_level: "high",
      triggers: v3Triggers.map((trigger) => ({
        ...trigger,
        weight: 4,
        confidence: "high",
      })),
      has_document: true,
      document,
    };
    const validate = ajv.compile({
      $ref: "fingerly#/components/schemas/SDKEventOut",
    });
    expect(validate(payload), JSON.stringify(validate.errors)).toBe(true);

    const client = load({
      secretKey: "fly_sk_development_contract",
      fetchImpl: async () => Response.json(payload),
    });
    const decoded = await client.events.get(payload.request_id);
    expect(decoded.visitor_id).toBe("");
    expect(
      decoded.triggers.map(({ signal, group }) => ({ signal, group })),
    ).toEqual(v3Triggers);
    expect(decoded.document?.attestation?.status).toBe("verified");
  });

  it("decodes the AI agent on an ai_bot event", async () => {
    const fixture = fixtures.responses.find(
      (f: { name: string }) => f.name === "ai_agent",
    );
    const client = load({
      secretKey: "fly_sk_development_contract",
      fetchImpl: async () => Response.json(fixture.body),
    });
    const event = await client.events.get("id");
    expect(event.visitor_kind).toBe(VisitorKind.AiBot);
    const ai: AIAgent | undefined = event.ai;
    expect(ai?.id).toBe(AIAgentId.ChatgptUser);
    expect(ai?.name).toBe("ChatGPT-User");
    expect(ai?.provider).toBe(AIProvider.Openai);
    expect(ai?.provider_name).toBe("OpenAI");
    expect(ai?.purpose).toBe(AIPurpose.UserFetch);
    expect(ai?.runtime).toBe(AIRuntime.ProviderCloud);
    expect(ai?.declared).toBe(true);
    expect(ai?.verification.method).toBe(AIVerificationMethod.None);
    expect(ai?.verification.result).toBe(AIVerificationResult.NotAttempted);
  });

  it("decodes an undeclared AI agent, without id and provider", async () => {
    const fixture = fixtures.responses.find(
      (f: { name: string }) => f.name === "ai_agent",
    );
    const body = structuredClone(fixture.body);
    delete body.ai.id;
    delete body.ai.provider;
    body.ai.declared = false;
    const client = load({
      secretKey: "fly_sk_development_contract",
      fetchImpl: async () => Response.json(body),
    });
    const event = await client.events.get("id");
    expect(event.ai).toBeDefined();
    expect(event.ai).not.toHaveProperty("id");
    expect(event.ai).not.toHaveProperty("provider");
    expect(event.ai?.name).toBe("ChatGPT-User");
    expect(event.ai?.provider_name).toBe("OpenAI");
    expect(event.ai?.declared).toBe(false);

    const sightings = load({
      secretKey: "fly_sk_development_contract",
      fetchImpl: async () =>
        Response.json({
          rules_version: "r1",
          items: [{ ttl: 60, visitor_kind: "ai_bot", ai: body.ai }],
        }),
    });
    const answer = await sightings.agents.sightings([
      { user_agent: "", client_ip: "198.51.100.1" },
    ]);
    expect(answer.items[0]?.ai).toEqual(body.ai);
    expect(answer.items[0]?.ai).not.toHaveProperty("provider");
  });

  it("refuses an AI agent without provider_name", async () => {
    const fixture = fixtures.responses.find(
      (f: { name: string }) => f.name === "ai_agent",
    );
    const body = structuredClone(fixture.body);
    delete body.ai.provider_name;
    const client = load({
      secretKey: "fly_sk_development_contract",
      fetchImpl: async () => Response.json(body),
    });
    await expect(client.events.get("id")).rejects.toThrow();
  });

  it("leaves ai absent on an event that is not an AI agent", async () => {
    const fixture = fixtures.responses.find(
      (f: { name: string }) => f.name === "event",
    );
    const client = load({
      secretKey: "fly_sk_development_contract",
      fetchImpl: async () => Response.json(fixture.body),
    });
    const event = await client.events.get("id");
    expect(event.visitor_kind).not.toBe(VisitorKind.AiBot);
    expect(event.ai).toBeUndefined();
  });

  it("decodes AI agent values a newer server adds", async () => {
    const fixture = fixtures.responses.find(
      (f: { name: string }) => f.name === "ai_agent",
    );
    const body = {
      ...fixture.body,
      visitor_kind: "not_yet_a_kind",
      ai: {
        ...fixture.body.ai,
        purpose: "not_yet_a_purpose",
        runtime: "not_yet_a_runtime",
        verification: {
          method: "not_yet_a_method",
          result: "not_yet_a_result",
        },
      },
    };
    const client = load({
      secretKey: "fly_sk_development_contract",
      fetchImpl: async () => Response.json(body),
    });
    const event = await client.events.get("id");
    expect(event.visitor_kind).toBe("not_yet_a_kind");
    expect(event.ai?.purpose).toBe("not_yet_a_purpose");
    expect(event.ai?.runtime).toBe("not_yet_a_runtime");
    expect(event.ai?.verification).toEqual({
      method: "not_yet_a_method",
      result: "not_yet_a_result",
    });
  });

  it("decodes attest_skipped and downgrade on an unproven native attestation", async () => {
    const attestation: Attestation = {
      state: "not_attested",
      platform: "ios",
      status: "absent",
      attest_skipped: "timeout",
      downgrade: true,
    };
    const payload: Event = {
      request_id: "0199a963-e400-7000-8000-000000000098",
      project_id: "0199a963-e400-7000-8000-0000000000a1",
      visitor_id: "",
      occurred_at: "2026-09-17T12:00:00Z",
      state: "enriched",
      environment: "development",
      platform: "ios",
      sdk_platform: "ios",
      sdk_version: "0.3.0",
      suspect_score: 30,
      suspect_level: "high",
      triggers: [
        { signal: "attestation_failed", weight: 30, confidence: "high" },
      ],
      has_document: true,
      document: {
        schema: 1,
        request_id: "0199a963-e400-7000-8000-000000000098",
        occurred_at: "2026-09-17T12:00:00Z",
        sdk: { platform: "ios", version: "0.3.0" },
        risk: {
          platform: "ios",
          score: 30,
          level: "high",
          threshold: 20,
          source: "default",
          triggers: [{ signal: "attestation_downgrade", weight: 30 }],
        },
        attestation,
      },
    };

    const client = load({
      secretKey: "fly_sk_development_contract",
      fetchImpl: async () => Response.json(payload),
    });
    const decoded = await client.events.get(payload.request_id);
    expect(decoded.document?.attestation?.attest_skipped).toBe("timeout");
    expect(decoded.document?.attestation?.downgrade).toBe(true);
    expect(decoded.document?.risk?.triggers[0]?.signal).toBe(
      "attestation_downgrade",
    );
  });
});
