import { describe, expect, expectTypeOf, it } from "vitest";
import {
  AIAgentId,
  AIProvider,
  AIPurpose,
  AIRuntime,
  AIVerificationMethod,
  AIVerificationResult,
  Anonymity,
  AttestSkippedReason,
  AttestationState,
  AttestationStatus,
  BillingStatus,
  Browser,
  CheckReason,
  CheckResult,
  Confidence,
  DeviceCheckErrorCode,
  DeviceKind,
  Environment,
  EventState,
  OperatingSystem,
  Platform,
  ProxyFailureKind,
  RateLimitScope,
  RefusalReason,
  RiskSource,
  SdkPlatform,
  Signal,
  StateReason,
  SuspectLevel,
  VerifyReason,
  VisitorKind,
  WebhookEnvironment,
  WebhookEventType,
  type AIAgent,
  type Attestation,
  type EventAI,
  type EventDocument,
  type EventFiredSignal,
  type EventListOptions,
  type EventObject,
  type ProxyFailure,
  type SignalName,
  type VerifyResult,
} from "../src/index.js";

// Snapshots of the server's own lists, which the constants must match exactly.
// Signal groups: server domain/risk/groups.go. Raw signals: domain/risk/signals.go.
const SERVER_GROUPS = [
  "active_call",
  "android_emulator",
  "attestation_failed",
  "attestation_missing",
  "bootloader_unlocked",
  "bot",
  "browser_tampering",
  "cloned_app",
  "custom_root_ca",
  "datacenter_proxy",
  "developer_tools",
  "device_farm",
  "device_inconsistent",
  "embedded_web_view",
  "fingerprint_suppressed",
  "instrumentation_detected",
  "high_activity",
  "identity_obfuscated",
  "incognito_mode",
  "ios_simulator",
  "ip_blocklist",
  "ip_reputation",
  "jailbroken_device",
  "location_spoofing",
  "mitm_attack",
  "network_anomaly",
  "privacy_settings",
  "private_profile",
  "remote_control",
  "report_incomplete",
  "residential_proxy",
  "rooted_device",
  "secondary_user_profile",
  "tor",
  "virtual_machine",
  "vpn",
];
const SERVER_SIGNALS = [
  "active_call",
  "ai_spoofed",
  "antidetect_browser",
  "anycast_ip",
  "app_cloner",
  "attestation_downgrade",
  "attestation_failed",
  "attestation_missing",
  "automation",
  "bad_bot",
  "bogon_ip",
  "bootloader_unlocked",
  "custom_root_ca",
  "datacenter_ip",
  "developer_tools",
  "device_activity_high",
  "device_activity_very_high",
  "device_farm",
  "device_inconsistent",
  "embedded_web_view",
  "emulator",
  "fetch_metadata_missing",
  "fingerprint_suppressed",
  "instrumentation",
  "geo_mismatch",
  "high_activity",
  "identity_obfuscated",
  "incognito",
  "private_recurrence",
  "ip_abuser",
  "ip_blocklist_attack_source",
  "ip_blocklist_email_spam",
  "jailbreak",
  "mitm_attack",
  "play_app_unrecognized",
  "play_device_integrity_failed",
  "privacy_settings",
  "private_profile",
  "probe_errors",
  "proxy",
  "remote_control",
  "repeated_reinstall",
  "report_incomplete",
  "residential_proxy",
  "residential_proxy_high_confidence",
  "residential_proxy_low_confidence",
  "residential_proxy_medium_confidence",
  "root_apps",
  "secondary_user_profile",
  "simulator",
  "tampering",
  "tor",
  "virtual_machine",
  "vpn_high_confidence",
  "vpn_low_confidence",
  "vpn_medium_confidence",
  "vpn_mobile",
  "vpn_os_mismatch",
  "vpn_public",
  "vpn_relay",
  "web_ticket_invalid",
  "web_ticket_missing",
];

/** The member name a value gets: PascalCase, word by word. */
const memberName = (value: string) =>
  value
    .split(/[._-]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");

const sorted = (values: Iterable<string>) => [...new Set(values)].sort();

const constants: Record<string, Record<string, string>> = {
  AIAgentId,
  AIProvider,
  AIPurpose,
  AIRuntime,
  AIVerificationMethod,
  AIVerificationResult,
  Anonymity,
  AttestSkippedReason,
  AttestationState,
  AttestationStatus,
  CheckReason,
  CheckResult,
  Confidence,
  DeviceCheckErrorCode,
  DeviceKind,
  Environment,
  EventState,
  Platform,
  ProxyFailureKind,
  Signal,
  StateReason,
  SuspectLevel,
  VerifyReason,
  VisitorKind,
  WebhookEventType,
};

describe("enum constants", () => {
  for (const [name, constant] of Object.entries(constants))
    it(`${name} names every value after itself, once`, () => {
      const values = Object.values(constant);
      expect(new Set(values).size).toBe(values.length);
      for (const [key, value] of Object.entries(constant))
        expect(key).toBe(value === "" ? "Ok" : memberName(value));
    });

  it("Signal lists every server signal group and raw signal", () => {
    expect(sorted(Object.values(Signal))).toEqual(
      sorted([...SERVER_GROUPS, ...SERVER_SIGNALS]),
    );
  });

  it("matches the server's other closed sets", () => {
    expect(Object.values(SuspectLevel)).toEqual(["low", "medium", "high"]);
    expect(Object.values(Confidence)).toEqual(["low", "medium", "high"]);
    expect(Object.values(CheckResult)).toEqual([
      "found",
      "not_found",
      "not_checked",
    ]);
    expect(Object.values(CheckReason)).toEqual([
      "no_history",
      "learning",
      "not_in_report",
      "not_supported",
    ]);
    expect(Object.values(AttestationState)).toEqual([
      "attested",
      "not_attested",
      "failed",
    ]);
    expect(Object.values(AttestationStatus)).toEqual([
      "verified",
      "indeterminate",
      "invalid",
      "absent",
      "unconfigured",
    ]);
    expect(Object.values(WebhookEventType)).toEqual([
      "identification.completed",
      "identification.refused",
      "visitor.suspect",
      "billing.status_changed",
      "usage.daily_settled",
      "webhook.test",
    ]);
    expect(Object.values(EventState)).toEqual([
      "pending",
      "enriched",
      "unavailable",
    ]);
    expect(Object.values(AttestSkippedReason)).toEqual([
      "not_offered",
      "unsupported",
      "challenge_unavailable",
      "key_error",
      "timeout",
      "backoff",
      "install_unavailable",
    ]);
    expect(Object.values(Platform)).toEqual(["web", "android", "ios"]);
    expect(Object.values(Environment)).toEqual([
      "production",
      "staging",
      "development",
    ]);
    expect(Object.values(Browser)).toEqual([
      "Brave",
      "Chrome",
      "DuckDuckGo",
      "Edge",
      "Firefox",
      "Opera",
      "Safari",
      "Samsung Internet",
      "Tor Browser",
      "Vivaldi",
      "Yandex Browser",
    ]);
    expect(Object.values(OperatingSystem)).toEqual([
      "Android",
      "ChromeOS",
      "iOS",
      "Linux",
      "macOS",
      "Windows",
    ]);
    expect(Object.values(SdkPlatform)).toEqual([
      "web",
      "ios",
      "android",
      "react-native-ios",
      "react-native-android",
      "flutter-ios",
      "flutter-android",
      "lynx-ios",
      "lynx-android",
    ]);
    expect(Object.values(RiskSource)).toEqual([
      "key",
      "organization",
      "default",
    ]);
    expect(Object.values(WebhookEnvironment)).toEqual(["live", "test"]);
    expect(Object.values(RefusalReason)).toEqual([
      "expired_key",
      "revoked_key",
      "origin_not_allowed",
      "secret_key_in_app",
      "app_not_configured",
      "app_not_allowed",
      "organization_suspended",
      "billing_blocked",
      "no_credit",
      "rate_limited",
    ]);
    expect(Object.values(RateLimitScope)).toEqual([
      "key",
      "organization",
      "organization_nonproduction",
      "organization_reserve",
      "project_share",
      "address",
      "daily",
    ]);
    expect(Object.values(BillingStatus)).toEqual([
      "free",
      "active",
      "past_due",
      "blocked",
    ]);
    expect(Object.values(Anonymity)).toEqual([
      "tor",
      "relay",
      "vpn",
      "proxy",
      "hosting",
      "none",
    ]);
    expect(Object.values(StateReason)).toEqual([
      "no-ip-database",
      "client-address-unusable",
      "ip-database-not-loaded",
      "ip-database-record-unreadable",
      "no-enricher-configured",
      "unknown",
    ]);
    expect(Object.values(DeviceKind)).toEqual([
      "desktop",
      "mobile",
      "tablet",
      "server",
    ]);
    expect(Object.values(VisitorKind)).toEqual([
      "human",
      "ai_bot",
      "automation",
      "search_crawler",
      "unknown",
    ]);
    expect(Object.values(AIAgentId)).toEqual([
      "gptbot",
      "oai-searchbot",
      "chatgpt-user",
      "chatgpt-agent",
      "claude-agent",
      "claude-user",
      "claude-searchbot",
      "claudebot",
      "claude-web",
      "anthropic-ai",
      "google-agent",
      "google-notebooklm",
      "gemini-deep-research",
      "google-cloudvertexbot",
      "perplexity-user",
      "perplexitybot",
      "meta-externalfetcher",
      "meta-externalagent",
      "meta-webindexer",
      "amzn-user",
      "amzn-searchbot",
      "amazonbot",
      "mistralai-user",
      "duckassistbot",
      "bytespider",
      "ccbot",
      "youbot",
      "diffbot",
      "cohere-ai",
      "timpibot",
      "omgili",
      "imagesiftbot",
      "ai2bot",
      "browserbase",
      "anchor-browser",
    ]);
    expect(Object.values(AIProvider)).toEqual([
      "openai",
      "anthropic",
      "google",
      "perplexity",
      "meta",
      "amazon",
      "mistral-ai",
      "duckduckgo",
      "bytedance",
      "common-crawl",
      "you-com",
      "diffbot",
      "cohere",
      "timpi",
      "webz-io",
      "imagesift",
      "allen-institute-for-ai",
      "browserbase",
      "anchor-browser",
    ]);
    expect(Object.values(AIPurpose)).toEqual([
      "training",
      "search",
      "user_fetch",
      "agent",
    ]);
    expect(Object.values(AIRuntime)).toEqual([
      "provider_cloud",
      "hosted_browser",
      "user_device",
    ]);
    expect(Object.values(AIVerificationMethod)).toEqual([
      "signature",
      "ip_list",
      "reverse_dns",
      "none",
    ]);
    expect(Object.values(AIVerificationResult)).toEqual([
      "pass",
      "fail",
      "not_attempted",
    ]);
  });

  it("matches the SDK's own closed sets", () => {
    expect(Object.values(VerifyReason)).toEqual([
      "",
      "not_found",
      "too_old",
      "tag_mismatch",
      "unidentifiable",
      "unscored",
      "already_consumed",
    ]);
    expect(Object.values(DeviceCheckErrorCode)).toEqual([
      "device_check_not_held",
      "device_check_spent",
      "device_check_busy",
      "credential_unavailable",
      "bits_required",
      "apple_rejected",
      "device_check_unavailable",
    ]);
    expect(Object.values(ProxyFailureKind)).toEqual([
      "timeout",
      "upstream",
      "misconfigured",
    ]);
  });
});

describe("enum types", () => {
  it("derives each type from its constant's values", () => {
    expectTypeOf<SuspectLevel>().toEqualTypeOf<"low" | "medium" | "high">();
    expectTypeOf<AttestationState>().toEqualTypeOf<
      "attested" | "not_attested" | "failed"
    >();
    expectTypeOf<VerifyReason>().toEqualTypeOf<
      | ""
      | "not_found"
      | "too_old"
      | "tag_mismatch"
      | "unidentifiable"
      | "unscored"
      | "already_consumed"
    >();
    expectTypeOf<SignalName>().toEqualTypeOf<Signal | (string & {})>();
    expectTypeOf(
      Signal.FingerprintSuppressed,
    ).toEqualTypeOf<"fingerprint_suppressed">();
  });

  it("types SDK-produced values closed", () => {
    expectTypeOf<VerifyResult["reason"]>().toEqualTypeOf<VerifyReason>();
    expectTypeOf<ProxyFailure["kind"]>().toEqualTypeOf<ProxyFailureKind>();
    expectTypeOf<EventListOptions["level"]>().toEqualTypeOf<
      SuspectLevel | undefined
    >();
    expectTypeOf<EventListOptions["kind"]>().toEqualTypeOf<
      VisitorKind | undefined
    >();
    expectTypeOf<EventListOptions["aiAgent"]>().toEqualTypeOf<
      AIAgentId | undefined
    >();
    expectTypeOf<EventListOptions["aiProvider"]>().toEqualTypeOf<
      AIProvider | undefined
    >();
    expectTypeOf<EventListOptions["aiPurpose"]>().toEqualTypeOf<
      AIPurpose | undefined
    >();
  });

  it("types server values open, accepting constants, literals and new values", () => {
    expectTypeOf<NonNullable<EventObject["risk"]>["level"]>().toEqualTypeOf<
      SuspectLevel | (string & {})
    >();
    expectTypeOf<EventObject["state"]>().toEqualTypeOf<
      EventState | (string & {})
    >();
    expectTypeOf<EventObject["state_reason"]>().toEqualTypeOf<
      StateReason | (string & {}) | null
    >();
    expectTypeOf<EventObject["device"]["platform"]>().toEqualTypeOf<
      Platform | (string & {})
    >();
    expectTypeOf<EventObject["environment"]>().toEqualTypeOf<
      Environment | (string & {})
    >();
    expectTypeOf<
      NonNullable<EventObject["network"]>["anonymity"]
    >().toEqualTypeOf<Anonymity | (string & {}) | null>();
    expectTypeOf<EventObject["device"]["os"]>().toEqualTypeOf<
      OperatingSystem | (string & {}) | null
    >();
    expectTypeOf<EventObject["sdk"]["platform"]>().toEqualTypeOf<
      SdkPlatform | (string & {})
    >();
    expectTypeOf<
      NonNullable<EventObject["device"]["agent"]>["name"]
    >().toEqualTypeOf<string>();
    expectTypeOf<EventObject["device"]["kind"]>().toEqualTypeOf<
      DeviceKind | (string & {}) | null
    >();
    expectTypeOf<EventObject["visitor"]["kind"]>().toEqualTypeOf<
      VisitorKind | (string & {})
    >();
    expectTypeOf<
      EventObject["visitor"]["ai"]
    >().toEqualTypeOf<EventAI | null>();
    expectTypeOf<EventAI["id"]>().toEqualTypeOf<
      AIAgentId | (string & {}) | null
    >();
    expectTypeOf<EventAI["provider"]>().toEqualTypeOf<
      AIProvider | (string & {}) | null
    >();
    expectTypeOf<AIAgent["id"]>().toEqualTypeOf<
      AIAgentId | (string & {}) | undefined
    >();
    expectTypeOf<AIAgent["provider"]>().toEqualTypeOf<
      AIProvider | (string & {}) | undefined
    >();
    expectTypeOf<AIAgent["name"]>().toEqualTypeOf<string>();
    expectTypeOf<AIAgent["provider_name"]>().toEqualTypeOf<string>();
    expectTypeOf(AIAgentId.ChatgptAgent).toEqualTypeOf<"chatgpt-agent">();
    expectTypeOf(AIProvider.Openai).toEqualTypeOf<"openai">();
    expectTypeOf<AIAgent["purpose"]>().toEqualTypeOf<
      AIPurpose | (string & {})
    >();
    expectTypeOf<AIAgent["runtime"]>().toEqualTypeOf<
      AIRuntime | (string & {})
    >();
    expectTypeOf<AIAgent["verification"]["method"]>().toEqualTypeOf<
      AIVerificationMethod | (string & {})
    >();
    expectTypeOf<AIAgent["verification"]["result"]>().toEqualTypeOf<
      AIVerificationResult | (string & {})
    >();
    expectTypeOf<EventFiredSignal["signal"]>().toEqualTypeOf<SignalName>();
    expectTypeOf<EventFiredSignal["confidence"]>().toEqualTypeOf<
      Confidence | (string & {}) | null
    >();
    expectTypeOf<Attestation["state"]>().toEqualTypeOf<
      AttestationState | (string & {})
    >();
    expectTypeOf<NonNullable<EventDocument["risk"]>["level"]>().toEqualTypeOf<
      SuspectLevel | (string & {})
    >();

    const event = { risk: null, visitor: {} } as unknown as EventObject;
    // Both spellings compile, and so does a value a newer server adds.
    const literal = event.risk?.level === "high";
    const constant = event.risk?.level === SuspectLevel.High;
    const future = event.visitor.kind === "not_yet_a_kind";
    const signals: SignalName[] = [
      Signal.FingerprintSuppressed,
      "fingerprint_suppressed",
      "not_yet_a_signal",
    ];
    expect([literal, constant, future, signals.length]).toEqual([
      false,
      false,
      false,
      3,
    ]);
    expect(signals.includes(Signal.FingerprintSuppressed)).toBe(true);
  });
});
