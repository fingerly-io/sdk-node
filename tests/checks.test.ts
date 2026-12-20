import { readFileSync } from "node:fs";
import { describe, expect, expectTypeOf, it } from "vitest";
import {
  CheckReason,
  CheckResult,
  Confidence,
  Signal,
  load,
  type Check,
  type Checks,
  type Event,
  type EventTrigger,
  type SignalName,
  type Velocity,
  type VelocityWindow,
  type VisitorTimes,
} from "../src/index.js";

const fixtures = JSON.parse(
  readFileSync(new URL("../contract/fixtures.json", import.meta.url), "utf8"),
);
const eventChecks = fixtures.responses.find(
  (f: { name: string }) => f.name === "event_checks",
);

function clientAnswering(body: unknown) {
  return load({
    secretKey: "fly_sk_development_contract",
    fetchImpl: async () => Response.json(body),
  });
}

async function read(body: unknown): Promise<Event> {
  return clientAnswering(body).events.get("id");
}

// The named fields of Checks, without its index signature for unknown groups.
type CheckGroupField = keyof {
  [K in keyof Checks as string extends K ? never : K]: Checks[K];
};

// `satisfies` refuses a missing or an extra key at compile time (tsc runs
// over the tests), so these keys are exactly the typed fields of Checks.
const CHECK_FIELDS = {
  tor: true,
  ios_simulator: true,
  mitm_attack: true,
  frida_detected: true,
  virtual_machine: true,
  remote_control: true,
  datacenter_proxy: true,
  ip_blocklist: true,
  rooted_device: true,
  bootloader_unlocked: true,
  jailbroken_device: true,
  android_emulator: true,
  cloned_app: true,
  browser_tampering: true,
  fingerprint_suppressed: true,
  identity_obfuscated: true,
  developer_tools: true,
  device_farm: true,
  bot: true,
  ip_reputation: true,
  residential_proxy: true,
  privacy_settings: true,
  embedded_web_view: true,
  high_activity: true,
  location_spoofing: true,
  vpn: true,
  incognito_mode: true,
  active_call: true,
  attestation_missing: true,
  attestation_failed: true,
  device_inconsistent: true,
  report_incomplete: true,
  custom_root_ca: true,
  secondary_user_profile: true,
  private_profile: true,
  network_anomaly: true,
} as const satisfies Record<CheckGroupField, true>;

describe("checks, visitor times and velocity", () => {
  it("Checks names exactly the contract's groups", () => {
    expectTypeOf<keyof typeof CHECK_FIELDS>().toEqualTypeOf<CheckGroupField>();
    expect(Object.keys(CHECK_FIELDS).sort()).toEqual(
      [...fixtures.groups].sort(),
    );
    expect(fixtures.groups).toHaveLength(36);
  });

  it("every group is also a Signal constant", () => {
    const signals: readonly string[] = Object.values(Signal);
    for (const group of fixtures.groups) expect(signals).toContain(group);
  });

  it("decodes every field of the event_checks fixture", async () => {
    const event = await read(eventChecks.body);
    expect(event).toEqual(eventChecks.body);

    const checks: Checks | undefined = event.checks;
    const tor: Check | undefined = checks?.tor;
    expect(tor).toEqual({ result: CheckResult.NotFound });
    expect(checks?.residential_proxy?.result).toBe(CheckResult.NotFound);
    expect(checks?.residential_proxy?.partial).toBe(true);
    expect(checks?.vpn?.result).toBe(CheckResult.Found);
    expect(checks?.vpn?.confidence).toBe(Confidence.High);
    expect(checks?.vpn?.partial).toBeUndefined();
    expect(checks?.device_farm).toEqual({
      result: CheckResult.NotChecked,
      reason: CheckReason.NoHistory,
    });
    expect(checks?.browser_tampering?.reason).toBe(CheckReason.NotInReport);
    expect(checks?.developer_tools?.reason).toBe(CheckReason.NotSupported);
    expect(checks?.high_activity?.reason).toBe(CheckReason.Learning);
    expect(checks?.rooted_device).toBeUndefined();
    expect(Object.keys(checks ?? {})).toHaveLength(7);

    const visitor: VisitorTimes | undefined = event.visitor;
    expect(visitor?.first_seen_at).toBe("2026-09-15T08:30:00.123Z");
    expect(visitor?.last_seen_at).toBe("2026-09-17T11:00:00.000Z");

    const velocity: Velocity | undefined = event.velocity;
    const events: VelocityWindow | undefined = velocity?.events;
    expect(events).toEqual({ minutes_5: 1, hours_1: 3, hours_24: 12 });
    expect(velocity?.ip_events).toEqual({
      minutes_5: 2,
      hours_1: 7,
      hours_24: 40,
    });
    const networks: VelocityWindow | undefined = velocity?.distinct_networks;
    expect(networks).toEqual({ minutes_5: 1, hours_1: 2, hours_24: 3 });
    expect(velocity?.distinct_countries).toEqual({
      minutes_5: 1,
      hours_1: 1,
      hours_24: 2,
    });

    const triggers: EventTrigger[] = event.triggers;
    expect(triggers).toEqual([
      {
        signal: Signal.VpnPublic,
        group: Signal.Vpn,
        weight: 20,
        confidence: Confidence.High,
      },
      {
        signal: Signal.VpnMobile,
        group: Signal.Vpn,
        weight: 10,
        confidence: Confidence.Medium,
      },
    ]);
    expect(triggers.filter((t) => t.group === Signal.Vpn)).toHaveLength(2);
  });

  it("keeps an unknown group and an unknown reason", async () => {
    const body = {
      ...eventChecks.body,
      checks: {
        ...eventChecks.body.checks,
        new_group: { result: "not_checked", reason: "new_reason" },
        other_group: { result: "new_result" },
      },
    };
    const event = await read(body);
    const checks = event.checks!;
    expect(checks["new_group"]).toEqual({
      result: CheckResult.NotChecked,
      reason: "new_reason",
    });
    expect(checks["other_group"]?.result).toBe("new_result");
    expect(checks.vpn?.result).toBe(CheckResult.Found);
    expect(Object.keys(checks)).toContain("new_group");
    expect(JSON.parse(JSON.stringify(checks))).toEqual(body.checks);
  });

  it("decodes the fields on every row of a page", async () => {
    const pageFixture = fixtures.responses.find(
      (f: { name: string }) => f.name === "page",
    );
    const page = await clientAnswering({
      ...pageFixture.body,
      rows: [eventChecks.body],
    }).events.list();
    expect(page.rows[0]?.checks?.vpn?.result).toBe(CheckResult.Found);
    expect(page.rows[0]?.velocity?.ip_events?.hours_24).toBe(40);
    expect(page.rows[0]?.velocity?.distinct_networks?.hours_24).toBe(3);
  });

  it("reads velocity without the distinct windows", async () => {
    const {
      distinct_networks: _networks,
      distinct_countries: _countries,
      ...velocity
    } = eventChecks.body.velocity;
    const event = await read({ ...eventChecks.body, velocity });
    expect(event.velocity?.events?.hours_24).toBe(12);
    expect(event.velocity?.ip_events?.hours_24).toBe(40);
    expect(event.velocity?.distinct_networks).toBeUndefined();
    expect(event.velocity?.distinct_countries).toBeUndefined();
    expect("distinct_networks" in event.velocity!).toBe(false);
    expect("distinct_countries" in event.velocity!).toBe(false);
  });

  it("reads an event without the new fields, as from an older server", async () => {
    const {
      checks: _checks,
      visitor: _visitor,
      velocity: _velocity,
      ...older
    } = eventChecks.body;
    const event = await read({
      ...older,
      triggers: [{ signal: "vpn", weight: 30 }],
    });
    expect(event.checks).toBeUndefined();
    expect(event.visitor).toBeUndefined();
    expect(event.velocity).toBeUndefined();
    expect(event.triggers[0]?.group).toBeUndefined();
    expect("checks" in event).toBe(false);
  });

  it("removes nulls and malformed parts rather than hand them on", async () => {
    const nulls = await read({
      ...eventChecks.body,
      checks: null,
      visitor: null,
      velocity: null,
      triggers: [{ signal: "vpn_public", group: null, weight: 20 }],
    });
    expect("checks" in nulls).toBe(false);
    expect("visitor" in nulls).toBe(false);
    expect("velocity" in nulls).toBe(false);
    expect("group" in nulls.triggers[0]!).toBe(false);

    const bad = await read({
      ...eventChecks.body,
      checks: {
        vpn: { result: "found", confidence: null, partial: "yes" },
        tor: null,
        bot: { reason: "learning" },
        device_farm: "found",
      },
      visitor: { first_seen_at: "2026-09-15T08:30:00.123Z", last_seen_at: 7 },
      velocity: {
        events: { minutes_5: 1, hours_1: 2, hours_24: -1 },
        ip_events: { minutes_5: 1, hours_1: 2, hours_24: 3 },
        distinct_networks: { minutes_5: 1, hours_1: "2", hours_24: 3 },
        distinct_countries: null,
      },
    });
    expect(bad.checks).toEqual({ vpn: { result: "found" } });
    expect(bad.visitor).toEqual({ first_seen_at: "2026-09-15T08:30:00.123Z" });
    expect(bad.velocity).toEqual({
      ip_events: { minutes_5: 1, hours_1: 2, hours_24: 3 },
    });

    const noFirstSeen = await read({
      ...eventChecks.body,
      visitor: { last_seen_at: "2026-09-17T11:00:00.000Z" },
      checks: [],
    });
    expect("visitor" in noFirstSeen).toBe(false);
    expect("checks" in noFirstSeen).toBe(false);
  });

  it("keeps a __proto__ group key as data", async () => {
    const raw = JSON.stringify(eventChecks.body).replace(
      '"checks":{',
      '"checks":{"__proto__":{"result":"found"},',
    );
    const client = load({
      secretKey: "fly_sk_development_contract",
      fetchImpl: async () =>
        new Response(raw, { headers: { "content-type": "application/json" } }),
    });
    const event = await client.events.get("id");
    const checks = event.checks!;
    expect(Object.getPrototypeOf(checks)).toBe(Object.prototype);
    expect(Object.prototype.hasOwnProperty.call(checks, "__proto__")).toBe(
      true,
    );
    expect(checks.vpn?.result).toBe(CheckResult.Found);
  });

  it("types the new fields open and optional", () => {
    expectTypeOf<Check["result"]>().toEqualTypeOf<
      CheckResult | (string & {})
    >();
    expectTypeOf<Check["reason"]>().toEqualTypeOf<
      CheckReason | (string & {}) | undefined
    >();
    expectTypeOf<EventTrigger["group"]>().toEqualTypeOf<
      SignalName | undefined
    >();
    expectTypeOf<Event["checks"]>().toEqualTypeOf<Checks | undefined>();
    expectTypeOf<Event["visitor"]>().toEqualTypeOf<VisitorTimes | undefined>();
    expectTypeOf<Event["velocity"]>().toEqualTypeOf<Velocity | undefined>();
  });
});
