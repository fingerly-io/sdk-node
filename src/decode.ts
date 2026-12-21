import type { AIAgent } from "./types.js";

/** True for a JSON object: not null and not an array. */
export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** True for a promise or anything else with a `then` method. */
export function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { then?: unknown }).then === "function"
  );
}

/**
 * Runs the customer's error hook. Neither a throw nor, from an async hook, a
 * rejection reaches the caller: a rejection nobody handles ends the process.
 */
export function callHook<T>(hook: (value: T) => void, value: T): void {
  try {
    const result: unknown = hook(value);
    if (isThenable(result)) result.then(undefined, () => {});
  } catch {
    // A logging hook must not break what it reports on.
  }
}

/**
 * An `ai` object of an agent sightings answer as {@link AIAgent} declares
 * it, copied field by field, or null when a required field is missing or a
 * field is of the wrong type. `id` and `provider` are optional (an undeclared
 * agent has neither) and are copied only when present. Values stay open: an
 * unknown id, provider, purpose or method is kept as the string it is.
 */
export function decodeAIAgent(value: unknown): AIAgent | null {
  if (!isObject(value)) return null;
  const {
    id,
    name,
    provider,
    provider_name,
    purpose,
    runtime,
    declared,
    verification,
  } = value;
  if (
    !optionalString(id) ||
    typeof name !== "string" ||
    !optionalString(provider) ||
    typeof provider_name !== "string" ||
    typeof purpose !== "string" ||
    typeof runtime !== "string" ||
    typeof declared !== "boolean" ||
    !isObject(verification) ||
    typeof verification.method !== "string" ||
    typeof verification.result !== "string"
  )
    return null;
  return {
    ...(typeof id === "string" ? { id } : {}),
    name,
    ...(typeof provider === "string" ? { provider } : {}),
    provider_name,
    purpose,
    runtime,
    declared,
    verification: { method: verification.method, result: verification.result },
  };
}

/** True for a string, or for a field that is absent (undefined or null). */
function optionalString(value: unknown): boolean {
  return value === undefined || value === null || typeof value === "string";
}

/*
 * Checks of the event object. Every key the contract names must be present
 * with its type; a nullable key may be `null`, never missing. Enum values are
 * checked only as strings, so a value a newer server adds passes. Keys the
 * SDK does not name are left on the object as they arrived. Nothing is
 * copied or changed: an answer that passes is handed on as it is, and one
 * that fails is the SDK's `invalid_response` error.
 */
type Check = (value: unknown) => boolean;

const string: Check = (value) => typeof value === "string";
const boolean: Check = (value) => typeof value === "boolean";
const integer: Check = (value) =>
  typeof value === "number" && Number.isSafeInteger(value);
const count: Check = (value) => integer(value) && (value as number) >= 0;
/** An RFC 3339 date-time with a zone that names a real instant. */
const RFC3339 =
  /^\d{4}-\d{2}-\d{2}[Tt ]\d{2}:\d{2}:\d{2}(\.\d+)?([Zz]|[+-]\d{2}:\d{2})$/;
const time: Check = (value) =>
  string(value) &&
  RFC3339.test(value as string) &&
  !Number.isNaN(Date.parse(value as string));
const nullable =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
const list =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);

const own = (object: Record<string, unknown>, key: string): boolean =>
  Object.prototype.hasOwnProperty.call(object, key);

/** An object with every key in `fields`, each passing its check. */
function shape(fields: Record<string, Check>): Check {
  const entries = Object.entries(fields);
  return (value) =>
    isObject(value) &&
    entries.every(([key, check]) => own(value, key) && check(value[key]));
}

/**
 * The 36 signal groups the SDK names, each a key on every scored event. A
 * test keeps this list equal to the contract's.
 */
export const SIGNAL_GROUPS = [
  "tor",
  "ios_simulator",
  "mitm_attack",
  "instrumentation_detected",
  "virtual_machine",
  "remote_control",
  "datacenter_proxy",
  "ip_blocklist",
  "rooted_device",
  "bootloader_unlocked",
  "jailbroken_device",
  "android_emulator",
  "cloned_app",
  "browser_tampering",
  "fingerprint_suppressed",
  "identity_obfuscated",
  "developer_tools",
  "device_farm",
  "bot",
  "ip_reputation",
  "residential_proxy",
  "privacy_settings",
  "embedded_web_view",
  "high_activity",
  "location_spoofing",
  "vpn",
  "incognito_mode",
  "active_call",
  "attestation_missing",
  "attestation_failed",
  "device_inconsistent",
  "report_incomplete",
  "custom_root_ca",
  "secondary_user_profile",
  "private_profile",
  "network_anomaly",
] as const;

const firedSignal = shape({
  signal: string,
  weight: integer,
  confidence: nullable(string),
});

const signalGroup = shape({
  result: string,
  confidence: nullable(string),
  partial: boolean,
  reason: nullable(string),
  fired: list(firedSignal),
});

/**
 * Every named group present, and every key, named or not, a group entry or
 * `null`: a group a newer server adds has the same shape.
 */
const signals: Check = (value) =>
  isObject(value) &&
  SIGNAL_GROUPS.every((group) => own(value, group)) &&
  Object.values(value).every(nullable(signalGroup));

const velocityWindow = shape({
  events: nullable(count),
  ip_events: nullable(count),
  distinct_networks: nullable(count),
  distinct_countries: nullable(count),
});

const eventAI = shape({
  id: nullable(string),
  name: string,
  provider: nullable(string),
  provider_name: string,
  purpose: string,
  runtime: string,
  declared: boolean,
  verification: shape({ method: string, result: string }),
});

const eventObject = shape({
  request_id: string,
  project_id: string,
  occurred_at: time,
  environment: string,
  origin: nullable(string),
  tag: nullable(string),
  state: string,
  state_reason: nullable(string),
  page: nullable(shape({ host: string, path: string })),
  visitor: shape({
    id: nullable(string),
    kind: string,
    identifiable: boolean,
    is_new: boolean,
    confidence: count,
    first_seen_at: nullable(string),
    last_seen_at: nullable(string),
    ai: nullable(eventAI),
  }),
  risk: nullable(
    shape({ score: count, level: string, threshold: nullable(count) }),
  ),
  signals: nullable(signals),
  device: shape({
    platform: string,
    kind: nullable(string),
    os: nullable(string),
    agent: nullable(shape({ name: string, version: nullable(string) })),
  }),
  sdk: shape({ platform: string, version: string, key_id: string }),
  network: nullable(
    shape({
      ip_network: string,
      asn: nullable(shape({ number: count, name: nullable(string) })),
      location: nullable(shape({ country_code: string, country_name: string })),
      anonymity: nullable(string),
    }),
  ),
  velocity: nullable(
    shape({
      minutes_5: velocityWindow,
      hours_1: velocityWindow,
      hours_24: velocityWindow,
    }),
  ),
});

const refusal = shape({
  request_id: string,
  sdk_key_id: string,
  project_id: nullable(string),
  reason: string,
  status: integer,
  retry_after_seconds: nullable(count),
  scope: nullable(string),
  suppressed: count,
});

/** Whether a value is a complete event object. */
export const acceptEventObject: (value: unknown) => boolean = eventObject;

/** Whether a value is a complete `identification.refused` payload. */
export const acceptRefusal: (value: unknown) => boolean = refusal;

/** Whether an event read has the event and the three keys beside it. */
export const acceptEventRead: (body: Record<string, unknown>) => boolean =
  shape({
    event: eventObject,
    has_document: boolean,
    consumed_at: nullable(string),
    document: nullable(isObject),
  });

/** Whether a page of events has its rows, each a complete event object. */
export const acceptEventList: (body: Record<string, unknown>) => boolean =
  shape({ rows: list(eventObject), page: count, page_size: count });

/** Whether a value is a webhook envelope; its `data` is checked by its type. */
export const acceptWebhookEnvelope: (value: unknown) => boolean = shape({
  id: string,
  type: string,
  version: integer,
  organization_id: string,
  environment: string,
  created_at: string,
  data: () => true,
});
