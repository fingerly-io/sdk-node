import { readFileSync } from "node:fs";
import type { EventObject, EventRead } from "../src/index.js";

/** One answer the server's own builder produced, from `contract/fixtures.json`. */
export interface ResponseFixture {
  name: string;
  schema: string;
  status: number;
  body: any;
}

/** The server-owned contract fixtures, as the SDK copy holds them. */
export const fixtures: {
  schema: number;
  groups: string[];
  responses: ResponseFixture[];
  webhooks: Array<{
    name: string;
    secret: string;
    payload: string;
    timestamp: string;
    signature: string;
    valid: boolean;
  }>;
} = JSON.parse(
  readFileSync(new URL("../contract/fixtures.json", import.meta.url), "utf8"),
);

/** A fresh copy of one fixture's body, safe to change. */
export function body(name: string): any {
  const found = fixtures.responses.find((fixture) => fixture.name === name);
  if (found === undefined) throw new Error(`no fixture ${name}`);
  return structuredClone(found.body);
}

/** A complete web event object, from the `event_web` fixture. */
export function eventObject(overrides: Partial<EventObject> = {}): EventObject {
  return { ...(body("event_web") as EventObject), ...overrides };
}

/** An event read around `event`, before the archive answered. */
export function eventRead(event: EventObject = eventObject()): EventRead {
  return { event, has_document: false, consumed_at: null, document: null };
}
