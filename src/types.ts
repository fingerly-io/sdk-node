import type { components } from "./generated/contract.js";

import type {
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
} from "./enums.js";

/**
 * Signal group and raw signal identifiers: the keys of an event's `signals`,
 * each fired signal's `signal`, and the signals of an archived risk report.
 * One of {@link Signal}, or a value a newer server added.
 */
export type SignalName = Signal | (string & {});

/** Platform-neutral hardware attestation verdict inside an archived document. */
export interface Attestation {
  state: AttestationState | (string & {});
  platform?: Platform | (string & {});
  status: AttestationStatus | (string & {});
  reason?: string;
  chain_length?: number;
  attestation_security_level?: string;
  keymint_security_level?: string;
  device_locked?: boolean;
  verified_boot_state?: string;
  nonce?: string;
  revocation_checked?: boolean;
  package_bound?: boolean;
  signer_bound?: boolean;
  /**
   * The app's own reason for sending no attestation, such as `not_offered`,
   * `unsupported` or `timeout`. Diagnostic only; it never lowers the score.
   */
  attest_skipped?: AttestSkippedReason | (string & {});
  /**
   * True when an unproven or rejected report named an install an attested
   * device owns, so it was answered unidentifiable.
   */
  downgrade?: boolean;
  mode?: string;
  app_id?: string;
  environment?: string;
  receipt?: string;
  risk_metric?: number;
  risk_metric_age_h?: number;
  device_check?: string;
  play_integrity?: Record<string, unknown>;
  [key: string]: unknown;
}

/** Allow-listed view of an archived identification submission. */
export interface EventDocument {
  schema: number;
  request_id: string;
  occurred_at: string;
  sdk: {
    platform: SdkPlatform | (string & {});
    version: string;
  };
  ip_network?: string;
  ip?: Record<string, unknown>;
  ip_error?: string;
  risk?: {
    platform: Platform | (string & {});
    score: number;
    level: SuspectLevel | (string & {});
    threshold: number;
    source: RiskSource | (string & {});
    revision?: number;
    triggers: Array<{
      signal: SignalName;
      weight: number;
      confidence?: Confidence | (string & {});
      reason?: string;
    }>;
  };
  attestation?: Attestation;
  velocity?: Record<string, unknown>;
  [key: string]: unknown;
}

/**
 * One identification, in the shape every surface answers it: the event read
 * and list, the `identification.completed` and `visitor.suspect` webhooks.
 *
 * Every key is always present. A key with no value is `null`, never missing:
 * `risk` and `signals` are `null` on an unscored event, `network` when the
 * request had no usable address, `velocity` when nothing was counted. Times
 * are RFC 3339 in UTC with milliseconds, such as `2026-09-16T09:41:12.482Z`.
 *
 * A key a newer server adds stays on the object as it arrived, so it reaches
 * your code before the SDK names it.
 */
export interface EventObject {
  /** Identifies this identification; what `events.get` reads. */
  request_id: string;
  /** The project of the key that sent the report. */
  project_id: string;
  /** When the identification happened. */
  occurred_at: string;
  /** The environment of the key that sent the report. */
  environment: Environment | (string & {});
  /** The page origin a browser sent; `null` when there was none, as from an app. */
  origin: string | null;
  /** The tag the client SDK was given; `null` when none was set. */
  tag: string | null;
  /** `EventState.Enriched`, or `EventState.Unavailable` when the address could not be looked up. */
  state: EventState | (string & {});
  /** Why the event is unavailable, such as `StateReason.NoIpDatabase`; `null` when `state` is enriched. */
  state_reason: StateReason | (string & {}) | null;
  /** The page the report came from; `null` when it named none. */
  page: EventPage | null;
  /** Who the visitor is. */
  visitor: EventVisitor;
  /** The score and its level; `null` when the event was not scored. Never treat `null` as zero. */
  risk: EventRisk | null;
  /** Every signal group and what it found; `null` when the event was not scored. */
  signals: EventSignals | null;
  /** What the report came from. */
  device: EventDevice;
  /** The SDK that sent the report and the key it used. */
  sdk: EventSDK;
  /** What is known about the address; `null` when the request had no usable address. */
  network: EventNetwork | null;
  /** How often this visitor and this address were identified; `null` when nothing was counted. */
  velocity: EventVelocity | null;
}

/** The page a report came from. */
export interface EventPage {
  /** The page's host, such as `shop.example.com`. */
  host: string;
  /** The page's path; `/` when the report named only a host. */
  path: string;
}

/**
 * Who an event's visitor is. Visitors are per project, so a visit in another
 * environment counts for `is_new`, `first_seen_at` and `last_seen_at`.
 */
export interface EventVisitor {
  /** The visitor ID, stable across visits; `null` when `identifiable` is false. */
  id: string | null;
  /** What sort of client made the request, such as `VisitorKind.Human`. */
  kind: VisitorKind | (string & {});
  /** False when the report carried too little to identify anyone. */
  identifiable: boolean;
  /** True on this visitor's first identification; false when `identifiable` is false. */
  is_new: boolean;
  /** How sure the identification is, 0 to 100; 0 when `identifiable` is false. */
  confidence: number;
  /** When this visitor was first seen; `null` when `identifiable` is false or the time was not recorded. */
  first_seen_at: string | null;
  /**
   * The last time this visitor was identified before this event, exact within
   * the last 25 hours and otherwise to within a day; `null` on a first visit,
   * when `identifiable` is false, or when the time was not recorded.
   */
  last_seen_at: string | null;
  /** The AI agent, when `kind` is `VisitorKind.AiBot`; `null` otherwise. */
  ai: EventAI | null;
}

/** Whether an AI agent's claimed identity was confirmed, and by which check. */
export interface AIVerification {
  method: AIVerificationMethod | (string & {});
  result: AIVerificationResult | (string & {});
}

/**
 * The AI agent behind an `ai_bot` event: who operates it, what its traffic is
 * for and whether its claim was confirmed.
 *
 * `verification.result` is `AIVerificationResult.Pass` (confirmed to come
 * from the operator it names), `AIVerificationResult.Fail` (the name is
 * borrowed: the request did not come from that operator) or
 * `AIVerificationResult.NotAttempted` with method `AIVerificationMethod.None`
 * (it could not be confirmed; the name is only the client's claim).
 *
 * Code compares `id` and `provider` with {@link AIAgentId} and
 * {@link AIProvider}; `name` and `provider_name` are display text that can
 * change. `id` names the agent the request claims to be, so a decision to let
 * an agent in also checks that `verification.result` is
 * `AIVerificationResult.Pass`.
 */
export interface EventAI {
  /** The agent's fixed identifier, such as `AIAgentId.ChatgptAgent`; `null` when `declared` is false. */
  id: AIAgentId | (string & {}) | null;
  /** The agent as its operator names it, such as `ChatGPT agent`. Display text: compare `id` instead. */
  name: string;
  /** The operator's fixed identifier, such as `AIProvider.Openai`; `null` when `declared` is false. */
  provider: AIProvider | (string & {}) | null;
  /** The operator's name as it writes it, such as `OpenAI`. Display text: compare `provider` instead. */
  provider_name: string;
  purpose: AIPurpose | (string & {});
  runtime: AIRuntime | (string & {});
  /** True when the agent named itself. */
  declared: boolean;
  verification: AIVerification;
}

/**
 * The AI agent behind an agent sightings answer. Like {@link EventAI}, except
 * that `id` and `provider` are absent, not `null`, when `declared` is false.
 */
export interface AIAgent {
  /** The agent's fixed identifier, such as `AIAgentId.ChatgptAgent`. Present when `declared` is true. */
  id?: AIAgentId | (string & {});
  /** The agent as its operator names it. Display text: compare `id` instead. */
  name: string;
  /** The operator's fixed identifier, such as `AIProvider.Openai`. Present when `declared` is true. */
  provider?: AIProvider | (string & {});
  /** The operator's name as it writes it. Display text: compare `provider` instead. */
  provider_name: string;
  purpose: AIPurpose | (string & {});
  runtime: AIRuntime | (string & {});
  /** True when the agent named itself. */
  declared: boolean;
  verification: AIVerification;
}

/**
 * An event's score, its level and the threshold that banded it. `level` is
 * `low` when `score` is under half of `threshold`, `medium` from there to
 * under `threshold`, and `high` from `threshold`.
 */
export interface EventRisk {
  /** The weighted sum of the signals that counted, 0 to 65,535. */
  score: number;
  level: SuspectLevel | (string & {});
  /** The project's threshold the level was set against; `null` on an event recorded before it was kept. */
  threshold: number | null;
}

/**
 * One signal group's answer on an event.
 *
 * - `result` is `CheckResult.Found` (at least one signal counts, listed in
 *   `fired`), `CheckResult.NotFound` (the group ran and nothing counts, which
 *   does not prove it absent) or `CheckResult.NotChecked` (see `reason`).
 * - `confidence` is the strongest in `fired`; `null` unless `Found`.
 * - `partial` is true only with `NotFound`, when part of the group could not
 *   run on this event.
 * - `reason`, such as `CheckReason.NotSupported`, is `null` unless `NotChecked`.
 */
export interface EventSignalGroup {
  result: CheckResult | (string & {});
  confidence: Confidence | (string & {}) | null;
  partial: boolean;
  reason: CheckReason | (string & {}) | null;
  /** The signals that count in this group; empty unless `result` is found. */
  fired: EventFiredSignal[];
}

/** One signal that counts in a group, with what it added to the score. */
export interface EventFiredSignal {
  /** The raw signal, such as `Signal.VpnPublic`. */
  signal: SignalName;
  /** What this signal added to the score, as weighted when the event was scored. */
  weight: number;
  /** How sure the signal is; `null` when it carries none. */
  confidence: Confidence | (string & {}) | null;
}

/**
 * An event's signal groups, one key per group on every scored event.
 *
 * A group is `null` when the event did not record it: a group added after
 * the event, or an event recorded before groups were kept. A group a newer
 * server adds is kept under its wire name on the same object, so it reaches
 * your code before the SDK is upgraded: read it as `signals["new_group"]`, or
 * walk every group with `Object.entries(signals)`.
 */
export interface EventSignals {
  tor: EventSignalGroup | null;
  ios_simulator: EventSignalGroup | null;
  mitm_attack: EventSignalGroup | null;
  instrumentation_detected: EventSignalGroup | null;
  virtual_machine: EventSignalGroup | null;
  remote_control: EventSignalGroup | null;
  datacenter_proxy: EventSignalGroup | null;
  ip_blocklist: EventSignalGroup | null;
  rooted_device: EventSignalGroup | null;
  bootloader_unlocked: EventSignalGroup | null;
  jailbroken_device: EventSignalGroup | null;
  android_emulator: EventSignalGroup | null;
  cloned_app: EventSignalGroup | null;
  browser_tampering: EventSignalGroup | null;
  fingerprint_suppressed: EventSignalGroup | null;
  identity_obfuscated: EventSignalGroup | null;
  developer_tools: EventSignalGroup | null;
  device_farm: EventSignalGroup | null;
  bot: EventSignalGroup | null;
  ip_reputation: EventSignalGroup | null;
  residential_proxy: EventSignalGroup | null;
  privacy_settings: EventSignalGroup | null;
  embedded_web_view: EventSignalGroup | null;
  high_activity: EventSignalGroup | null;
  location_spoofing: EventSignalGroup | null;
  vpn: EventSignalGroup | null;
  incognito_mode: EventSignalGroup | null;
  active_call: EventSignalGroup | null;
  attestation_missing: EventSignalGroup | null;
  attestation_failed: EventSignalGroup | null;
  device_inconsistent: EventSignalGroup | null;
  report_incomplete: EventSignalGroup | null;
  custom_root_ca: EventSignalGroup | null;
  secondary_user_profile: EventSignalGroup | null;
  private_profile: EventSignalGroup | null;
  network_anomaly: EventSignalGroup | null;
  /** A group this version of the SDK does not name yet. */
  [group: string]: EventSignalGroup | null | undefined;
}

/** What a report came from. */
export interface EventDevice {
  /** What the report was scored as: `Platform.Web`, `Platform.Android` or `Platform.Ios`. */
  platform: Platform | (string & {});
  /** Such as `DeviceKind.Mobile`; `null` when unknown. */
  kind: DeviceKind | (string & {}) | null;
  /** The operating system without a release, such as `OperatingSystem.MacOs`; `null` when unknown. */
  os: OperatingSystem | (string & {}) | null;
  /** The browser or app that sent the report; `null` when unknown. */
  agent: EventDeviceAgent | null;
}

/** The browser or app that sent a report. */
export interface EventDeviceAgent {
  /**
   * The browser or app by name, such as `Browser.Chrome` or `iOS App`. Not a
   * closed set: compare with {@link Browser} and let any other value through.
   */
  name: string;
  /** The browser's major version; `null` on an app. */
  version: string | null;
}

/**
 * The SDK that sent a report. `platform` can name a bridge, such as
 * `SdkPlatform.ReactNativeIos`, where `device.platform` is what it was scored as.
 */
export interface EventSDK {
  platform: SdkPlatform | (string & {});
  version: string;
  /** The SDK key the report was sent with. */
  key_id: string;
}

/**
 * What is known about a request's address. `anonymity` is what the address
 * is; `signals` is what counted for your project, so the two can differ.
 */
export interface EventNetwork {
  /** The IPv4 /24 or IPv6 /40 the request came from, such as `203.0.113.0/24`; never the address. */
  ip_network: string;
  /** The autonomous system announcing the address; `null` when unknown. */
  asn: EventASN | null;
  /** The country the address is in; `null` when unknown. */
  location: EventLocation | null;
  /** Such as `Anonymity.Vpn`, or `Anonymity.None` for an ordinary address; `null` when it could not be classified. */
  anonymity: Anonymity | (string & {}) | null;
}

/** The autonomous system an address belongs to. */
export interface EventASN {
  /** The AS number, such as 3320. */
  number: number;
  /** The network's name; `null` when unknown. */
  name: string | null;
}

/** The country an address is in. */
export interface EventLocation {
  /** ISO 3166 two letter country code. */
  country_code: string;
  /** The country's English name. */
  country_name: string;
}

/**
 * How often this visitor and this address were identified, over the 5
 * minutes, hour and day up to and including the event, in its project,
 * environment and platform.
 */
export interface EventVelocity {
  minutes_5: EventVelocityWindow;
  hours_1: EventVelocityWindow;
  hours_24: EventVelocityWindow;
}

/** The four counts of one window. A count is `null` when it was not counted. */
export interface EventVelocityWindow {
  /** Identifications of this visitor; `null` when `visitor.identifiable` is false. */
  events: number | null;
  /** Identifications from this address, by any visitor; `null` when `network` is `null`. */
  ip_events: number | null;
  /** Distinct networks this visitor came from, this one included; at most 48, meaning 48 or more. */
  distinct_networks: number | null;
  /** Distinct countries this visitor came from, this one included; at most 16, meaning 16 or more. */
  distinct_countries: number | null;
}

/** The answer of `events.get`: the event, and what the archive adds beside it. */
export interface EventRead {
  event: EventObject;
  /** Whether the archived submission can be read now: false until it has been archived. */
  has_document: boolean;
  /** When the event was first consumed; `null` while it has not been. */
  consumed_at: string | null;
  /**
   * An allow-listed view of the archived submission, with no raw signals,
   * user agent or address; `null` while `has_document` is false, or when the
   * archive could not answer in time.
   */
  document: EventDocument | null;
}

/** One page of events, newest first: the answer of `events.list`. */
export interface EventList {
  rows: EventObject[];
  page: number;
  page_size: number;
}

/** The `data` of an `identification.refused` webhook. */
export interface Refusal {
  /** Identifies the refused request. */
  request_id: string;
  /** The SDK key the request was sent with. */
  sdk_key_id: string;
  /** The key's project; `null` when the request named no key that exists. */
  project_id: string | null;
  /** Why the request was refused, such as `RefusalReason.RateLimited`. */
  reason: RefusalReason | (string & {});
  /** The HTTP status the request was answered with. */
  status: number;
  /** When a rate refusal can be retried; `null` for any other reason. */
  retry_after_seconds: number | null;
  /** Which limit refused the request, such as `RateLimitScope.Key`; `null` when none applies. */
  scope: RateLimitScope | (string & {}) | null;
  /** Refusals of the same reason folded into this one since the last one sent. */
  suppressed: number;
}

/** The envelope every webhook delivery shares. */
interface WebhookEnvelope {
  /** Identifies this webhook event; the same on every retry, so deduplicate on it. */
  id: string;
  /** The envelope version, 1. */
  version: number;
  organization_id: string;
  /** `WebhookEnvironment.Live` for production traffic, `WebhookEnvironment.Test` otherwise. */
  environment: WebhookEnvironment | (string & {});
  /** When it happened, RFC 3339 in UTC. */
  created_at: string;
}

/** The webhook types whose `data` is passed on as parsed JSON. */
type OtherWebhookEventType = Exclude<
  WebhookEventType,
  "identification.completed" | "visitor.suspect" | "identification.refused"
>;

/**
 * A webhook delivery, from `parseWebhook`. Compare `type` to narrow `data`:
 * the event object for `identification.completed` and `visitor.suspect`, a
 * {@link Refusal} for `identification.refused`, and the parsed JSON for any
 * other type. A type a newer server adds also arrives with the parsed JSON,
 * so keep a default branch.
 */
export type WebhookEvent =
  | (WebhookEnvelope & {
      type: "identification.completed" | "visitor.suspect";
      data: EventObject;
    })
  | (WebhookEnvelope & {
      type: "identification.refused";
      data: Refusal;
    })
  | (WebhookEnvelope & {
      type: OtherWebhookEventType;
      data: Record<string, unknown>;
    });

/**
 * One request your server served, as raw input for
 * `fingerly.agents.sightings`. Never the path, query, cookies or body.
 */
export interface AgentSighting {
  /** The `User-Agent` header as received, or `""`; at most 4096 bytes. */
  user_agent: string;
  /** One IPv4 or IPv6 literal from a source your app trusts. */
  client_ip: string;
  /** The `Host` the request was sent to. */
  host?: string;
  /** The request method as received; GET when absent. */
  method?: string;
  /** The `Signature` header; at most 4096 bytes. */
  signature?: string;
  /** The `Signature-Input` header; at most 4096 bytes. */
  signature_input?: string;
  /** The `Signature-Agent` header; at most 4096 bytes. */
  signature_agent?: string;
  /** Times this exact request was served since it was last reported; 1 when absent. */
  count?: number;
}

/**
 * What the API says sent one reported request. `ai` is present only when
 * `visitor_kind` is `ai_bot`.
 */
export interface AgentAnswer {
  /**
   * Seconds this answer may be reused for the same user agent, address and
   * `Signature-Agent`; 0 for a request carrying `Signature` and
   * `Signature-Input`.
   */
  ttl: number;
  visitor_kind: VisitorKind | (string & {});
  /** The agent's name, such as `GPTBot`; absent for a person's browser. */
  agent?: string;
  ai?: AIAgent;
}

/** The answer to `fingerly.agents.sightings`, one item per reported request. */
export interface AgentSightingsResponse {
  /** Names the server's rules; remembered answers are dropped when it changes. */
  rules_version: string;
  items: AgentAnswer[];
}

/** Options for the agent sightings reporter. */
export interface AgentSightingsOptions {
  /**
   * Server-only key: `fly_sk_{environment}_…`. Checked on the first report,
   * so it may be unset while a build loads the module.
   */
  secretKey: string | undefined;
  /**
   * Returns the visitor's address: exactly one IPv4 or IPv6 literal, from
   * infrastructure your app trusts, as for the proxy. `lookup` needs it to
   * answer synchronously; a promise makes `lookup` answer unknown. A request
   * whose address cannot be resolved is not reported.
   */
  clientIp(request: Request, peer: ProxyPeer): string | Promise<string>;
  /** API route version. Defaults to v1. */
  apiVersion?: string;
  /** Overrides the Fingerly API origin, as for the client. */
  endpoint?: string;
  /** Accepts a plain `http://` loopback endpoint, for a local API. */
  allowInsecureLoopback?: boolean;
  /** Replacement `fetch`, for tests or a host with its own HTTP stack. */
  fetchImpl?: typeof fetch;
  /**
   * Answers remembered, at most. Defaults to 4096 (about 1.5 MB); values
   * above 65536 are treated as 65536.
   */
  cacheSize?: number;
  /**
   * Response media types reported. Defaults to `text/html` and
   * `application/xhtml+xml`; a list replaces them.
   */
  contentTypes?: readonly string[];
  /** Path prefixes reported whatever the response's content type. */
  includePaths?: readonly string[];
  /**
   * Path prefixes never reported, including `/robots.txt`, `/llms.txt` and
   * `/llms-full.txt`, which are otherwise always reported.
   */
  excludePaths?: readonly string[];
  /**
   * Receives one concise line per problem, for your own logger, at most once
   * a minute each. Without it problems go to `console.error`. Lines never
   * carry a reported field.
   */
  onError?: ((failure: ProxyFailure) => void) | undefined;
  /** Monotonic clock in milliseconds; override only in tests. */
  now?: () => number;
}

/** Filters for `events.list`. Omitted filters are not sent. */
export interface EventListOptions {
  /** Start of the window; a `Date` is sent as RFC 3339. */
  from?: Date | string;
  /** End of the window; a `Date` is sent as RFC 3339. */
  to?: Date | string;
  /** 1-based page number. */
  page?: number;
  /** Rows per page; the server clamps it to its own maximum. */
  limit?: number;
  /** Restrict to one visitor id. */
  visitor?: string;
  /** Restrict to one suspect level. */
  level?: SuspectLevel;
  /** Restrict to one visitor kind, such as `VisitorKind.AiBot`. */
  kind?: VisitorKind;
  /**
   * Restrict to one AI agent, by identifier, such as
   * `AIAgentId.ChatgptAgent`. With `aiProvider`, both must match.
   */
  aiAgent?: AIAgentId;
  /**
   * Restrict to one AI agent operator, by provider identifier, such as
   * `AIProvider.Openai` (`openai`), not the display name.
   */
  aiProvider?: AIProvider;
  /** Restrict to one AI agent purpose, such as `AIPurpose.UserFetch`. */
  aiPurpose?: AIPurpose;
  /** Caller cancellation. */
  signal?: AbortSignal;
}

/** Options for the `Fingerly` client. */
export interface FingerlyOptions {
  /**
   * Server-only key: `fly_sk_{environment}_…`. Never ship it. Checked on the
   * first request, so `process.env.FINGERLY_SECRET_KEY` may be unset while a
   * build loads the module.
   */
  secretKey: string | undefined;
  /** API route version. Defaults to v1; the server must support it. */
  apiVersion?: string;
  /**
   * Overrides the Fingerly API origin: `https://host` or `https://host:port`,
   * with no path, query, fragment, credentials, whitespace or control bytes.
   * Anything else throws at construction.
   */
  endpoint?: string;
  /**
   * Accepts a plain `http://` endpoint on 127.0.0.1, localhost or [::1], for a
   * local development API. Off by default; plain HTTP to any other host is
   * always refused, because the secret key would travel unencrypted.
   */
  allowInsecureLoopback?: boolean;
  /** Replacement `fetch`, for tests or a host with its own HTTP stack. */
  fetchImpl?: typeof fetch;
  /** Deadline per request, including reading the body. Defaults to 5000. */
  timeoutMs?: number;
}

/** Inputs for `verifyWebhook`. */
export interface VerifyWebhookOptions {
  /** The endpoint's signing secret. */
  secret: string;
  /** The exact bytes received, before any JSON parsing. */
  payload: string | Uint8Array;
  /** The `x-fingerly-signature` header, which may hold several signatures. */
  signature: string | null | undefined;
  /** The `x-fingerly-timestamp` header, in whole seconds. */
  timestamp: string | null | undefined;
  /** Replay window in seconds. Defaults to 300. */
  toleranceSeconds?: number;
  /** Current time; override only in tests. */
  now?: Date;
}

/** Options for the same-origin proxy. */
export interface ProxyOptions {
  /**
   * Write-only credential created for customer-owned proxy infrastructure.
   * Checked on the first request, so it may be unset while a build loads the
   * route module.
   */
  proxyKey: string | undefined;
  /** API route version forwarded upstream. Defaults to v1. */
  apiVersion?: string;
  /**
   * Overrides the upstream origin implied by the key: `https://host` or
   * `https://host:port`, with no path, query, fragment, credentials,
   * whitespace or control bytes. Anything else throws at construction.
   */
  upstream?: string;
  /**
   * Accepts a plain `http://` upstream on 127.0.0.1, localhost or [::1], for a
   * local development API. Off by default; plain HTTP to any other host is
   * always refused, because the proxy key would travel unencrypted.
   */
  allowInsecureLoopback?: boolean;
  /**
   * The path the dashboard issued for this proxy, such as `/k7x2qm4a`, matched
   * exactly: no prefix, trailing slash, doubled slash, dot segment or encoded
   * character, and case-sensitive. Omit it when the framework already routes only that path to the
   * handler, as a Next.js `app/k7x2qm4a/route.ts` does.
   */
  path?: string;
  /** Request body limit; larger requests get HTTP 413. Defaults to 1 MiB. */
  maxBodyBytes?: number;
  /** Deadline covering the body read, IP lookup and upstream call. Defaults to 5000. */
  timeoutMs?: number;
  /**
   * Origins permitted to make cross-origin browser requests to this proxy. Omit
   * for same-origin routes.
   */
  allowedOrigins?: readonly string[] | undefined;
  /**
   * Returns the visitor's address: exactly one IPv4 or IPv6 literal. Take it
   * only from infrastructure your app trusts. `peer.remoteAddress` is the TCP
   * peer where the server exposes it (the Node handler does; a Fetch route
   * usually cannot). Anything else, including null from a missing header, is
   * a configuration error: the request is answered 500 without calling
   * upstream, and the problem is logged once per process.
   */
  clientIp(request: Request, peer: ProxyPeer): string | Promise<string>;
  /**
   * Replacement `fetch` for the upstream call. It must honour
   * `redirect: "manual"`: the proxy never follows a redirect, answers any 3xx
   * with 502, and answers 502 for a response marked `redirected` or whose
   * final URL is not the pinned ingest URL.
   */
  fetchImpl?: typeof fetch;
  /**
   * Receives one concise line per failure, for your own logger. Without it
   * failures go to `console.error`. Upstream failures are answered 502 or 504
   * and configuration problems 500; the handler itself never throws.
   */
  onError?: ((failure: ProxyFailure) => void) | undefined;
}

/** What the server knows about the connection a request arrived on. */
export interface ProxyPeer {
  /** The TCP peer address, when the server exposes it. */
  remoteAddress?: string | undefined;
}

/** A problem the proxy answered for instead of forwarding. */
export interface ProxyFailure {
  /**
   * `timeout`: the exchange (reading the visitor's body, the upstream call and
   * its answer) did not finish within the deadline (504).
   * `upstream`: it was unreachable or answered unusably (502).
   * `misconfigured`: the key or client IP callback is unusable (500); these
   * are reported once per process.
   */
  kind: ProxyFailureKind;
  /** One line, without stack, body or credentials. */
  message: string;
}

/**
 * The parts of a Node `IncomingMessage` the Node handler reads. Express,
 * NestJS and Fastify middleware all pass one; typed structurally so the
 * declarations do not require `@types/node`.
 */
export interface NodeRequest {
  readonly method?: string | undefined;
  readonly url?: string | undefined;
  readonly headers: Record<string, string | string[] | undefined>;
}

/** The parts of a Node `ServerResponse` the Node handler writes. */
export interface NodeResponse {
  statusCode: number;
  setHeader(name: string, value: number | string | readonly string[]): unknown;
  end(chunk?: unknown): unknown;
}

/** Express-style continuation, called when the request is not for the proxy. */
export type NodeNext = (error?: unknown) => void;

/**
 * The device's two DeviceCheck bits, from `fingerly.deviceCheck.query`. The
 * bits mean what you decide; Fingerly never reads them.
 */
export type DeviceCheckBits = components["schemas"]["DeviceCheckQueryOut"];

/** The bits to set with `fingerly.deviceCheck.write`; a bit left out keeps its value. */
export interface DeviceCheckWrite {
  bit0?: boolean;
  bit1?: boolean;
}

/** What Apple accepted: the bits the write named, and only those. */
export interface DeviceCheckWriteResult {
  bit0?: boolean;
  bit1?: boolean;
}

/** The first consumption of an event, from `fingerly.events.consume`. */
export interface EventConsumption {
  request_id: string;
  /** When the event was consumed, RFC 3339. */
  consumed_at: string;
  /** Always true: a later call throws `FingerlyEventAlreadyConsumedError`. */
  first: boolean;
}

/** Options for `fingerly.events.verify`. */
export interface VerifyOptions {
  /** Oldest acceptable event age in whole seconds; 300 by default. */
  maxAgeSeconds?: number;
  /** The tag the event must carry exactly; not checked when omitted. */
  tag?: string;
  /** Consume the event once every other check passes; true by default. */
  consume?: boolean;
  /** Caller cancellation, for both the read and the consumption. */
  signal?: AbortSignal;
}

/** The outcome of `fingerly.events.verify`. */
export interface VerifyResult {
  /** True only when every check passed (and the event was consumed, if asked). */
  ok: boolean;
  /** The first check that failed, or `""` when `ok`. */
  reason: VerifyReason;
  /** The event read; null only for `not_found`. */
  event: EventObject | null;
}
