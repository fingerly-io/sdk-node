import type {
  AIAgent,
  Check,
  Checks,
  Velocity,
  VelocityWindow,
  VisitorTimes,
} from "./types.js";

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
 * An `ai` object as {@link AIAgent} declares it, copied field by field, or
 * null when a required field is missing or a field is of the wrong type.
 * `id` and `provider` are optional (an undeclared agent has neither) and are
 * copied only when present. Values stay open: an unknown id, provider,
 * purpose or method is kept as the string it is.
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

/**
 * Whether an event as read from the API keeps what `Event` promises about
 * its AI agent: `ai` absent, or a complete agent. An `ai` of null is
 * removed, since the type says absent.
 */
export function acceptEvent(event: Record<string, unknown>): boolean {
  normalizeEvent(event);
  if (!("ai" in event)) return true;
  if (event.ai === null || event.ai === undefined) {
    delete event.ai;
    return true;
  }
  return decodeAIAgent(event.ai) !== null;
}

/**
 * Brings the optional `checks`, `visitor`, `velocity` and trigger `group`
 * fields to what `Event` declares, in place. Each is optional, so a null or
 * malformed value is removed rather than handed on: a bad check entry or
 * velocity window goes, and the rest stay. Unknown group keys and unknown
 * result or reason strings are kept as they are.
 */
function normalizeEvent(event: Record<string, unknown>): void {
  if ("checks" in event) {
    const checks = decodeChecks(event.checks);
    if (checks === null) delete event.checks;
    else event.checks = checks;
  }
  if ("visitor" in event) {
    const visitor = decodeVisitorTimes(event.visitor);
    if (visitor === null) delete event.visitor;
    else event.visitor = visitor;
  }
  if ("velocity" in event) {
    const velocity = decodeVelocity(event.velocity);
    if (velocity === null) delete event.velocity;
    else event.velocity = velocity;
  }
  if (Array.isArray(event.triggers))
    for (const trigger of event.triggers)
      if (
        isObject(trigger) &&
        "group" in trigger &&
        typeof trigger.group !== "string"
      )
        delete trigger.group;
}

/**
 * A `checks` object with every well-formed entry, known group or not, or
 * null when it is not an object. An entry needs a string `result`; a
 * `reason`, `confidence` or `partial` of the wrong type is left out.
 */
function decodeChecks(value: unknown): Checks | null {
  if (!isObject(value)) return null;
  const entries: Array<[string, Check]> = [];
  for (const [group, entry] of Object.entries(value)) {
    if (!isObject(entry) || typeof entry.result !== "string") continue;
    const { result, reason, confidence, partial } = entry;
    entries.push([
      group,
      {
        result,
        ...(typeof reason === "string" ? { reason } : {}),
        ...(typeof confidence === "string" ? { confidence } : {}),
        ...(typeof partial === "boolean" ? { partial } : {}),
      },
    ]);
  }
  // fromEntries defines each key as an own property, so even a key such as
  // `__proto__` stays data and never changes the object's prototype.
  return Object.fromEntries(entries);
}

function decodeVisitorTimes(value: unknown): VisitorTimes | null {
  if (!isObject(value) || typeof value.first_seen_at !== "string") return null;
  const { first_seen_at, last_seen_at } = value;
  return {
    first_seen_at,
    ...(typeof last_seen_at === "string" ? { last_seen_at } : {}),
  };
}

function decodeVelocity(value: unknown): Velocity | null {
  if (!isObject(value)) return null;
  const events = decodeVelocityWindow(value.events);
  const ipEvents = decodeVelocityWindow(value.ip_events);
  const distinctNetworks = decodeVelocityWindow(value.distinct_networks);
  const distinctCountries = decodeVelocityWindow(value.distinct_countries);
  return {
    ...(events !== null ? { events } : {}),
    ...(ipEvents !== null ? { ip_events: ipEvents } : {}),
    ...(distinctNetworks !== null
      ? { distinct_networks: distinctNetworks }
      : {}),
    ...(distinctCountries !== null
      ? { distinct_countries: distinctCountries }
      : {}),
  };
}

function decodeVelocityWindow(value: unknown): VelocityWindow | null {
  if (!isObject(value)) return null;
  const { minutes_5, hours_1, hours_24 } = value;
  if (!isCount(minutes_5) || !isCount(hours_1) || !isCount(hours_24))
    return null;
  return { minutes_5, hours_1, hours_24 };
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

/** Whether a page of events has its rows, each an acceptable event. */
export function acceptEventPage(page: Record<string, unknown>): boolean {
  return (
    Array.isArray(page.rows) &&
    page.rows.every((row) => isObject(row) && acceptEvent(row))
  );
}
