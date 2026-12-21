export interface paths {
    "/api/v1/agents/sightings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Report the requests your server served
         * @description Reports up to 200 requests your server served, as raw input, and answers what sent each one: `visitor_kind`, the agent's name and, for an AI agent, the `ai` object with whether its claim was confirmed. AI crawlers and fetchers that never run a page's JavaScript are seen only this way.
         *
         *     Free, and never part of the identification count. Each answer carries a `ttl`: the seconds it may be reused for the exact same user agent, address and Signature-Agent, so a server SDK reports a repeat request as a `count` on its next call rather than asking again. A request carrying Signature and Signature-Input has a `ttl` of 0. When `rules_version` changes, drop every remembered answer.
         *
         *     Calls are limited per key and per server address, and items per organization per day; a refused call answers `429` with `Retry-After` and `Fingerly-RateLimit-Scope`, and a server SDK then treats its requests as unchecked and serves them as usual.
         */
        post: operations["reportRequestsYourServerServed"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/attestation/challenge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Request an attestation challenge
         * @description Issues a one-time, five-minute challenge bound to the authenticated key. Android has the device keystore attest to it and iOS signs it with App Attest; either way the evidence goes in the identify request, and a report that does not carry one of these challenges is never treated as proven.
         */
        post: operations["requestAttestationChallenge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List events
         * @description Identification events from the secret key's own organization and environment, newest first, in a window of at most 30 days that starts at most 30 days ago. Each row is the event object `GET /events/{request_id}` answers as `event`. There is no total count: a page with fewer rows than `page_size` is the last.
         */
        get: operations["listEvents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/events/{request_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get an event
         * @description One identification event by its request ID, from the secret key's own organization and environment. Read it on your server to verify what a client reported before you act on it. `event` is the event object, the same one webhooks and a backend's identify answer carry; `has_document`, `consumed_at` and `document` sit beside it. An event is normally readable within a few seconds of the identification.
         */
        get: operations["getEvent"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/events/{request_id}/consume": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Mark an event consumed, once
         * @description Marks one identification event as consumed, atomically and once per organization, so a request ID handed from a page to your backend backs one decision only. The first call answers `200` with `first: true`; every later call answers `409 event_already_consumed`, with the first consume's time in the error's `details` entry for the field `consumed_at`. Read and check the event before you consume it. The flag is kept with the event and erased with it.
         */
        post: operations["markEventConsumedOnce"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/events/{request_id}/device-check": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Set the device's DeviceCheck bits
         * @description Spends the write DeviceCheck token held for this iOS event, once, to set bit0, bit1 or both with Apple, using your project's own Apple key. A bit left out keeps its value. The bits mean what you decide; Fingerly never reads them. Apple answers a write with no previous value; the event's read token, spent by the query route, is separate, so one identification supports one read and one write. Tokens are held for one hour, only for events whose App Attest evidence covered them, and only when DeviceCheck is switched on for the project's Apple credential. After a `503`, retry with the same bits: a token kept for a retry accepts only the request it was first used for.
         */
        put: operations["setDeviceDevicecheckBits"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/events/{request_id}/device-check/query": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Read the device's DeviceCheck bits
         * @description Spends the read DeviceCheck token held for this iOS event, once, to read the device's two bits from Apple. Apple asks for each token to be used once, so the event holds a second token for the write route: to read and then mark a device, read and write on the same identification. After a `503`, retry the read: a token kept for a retry accepts only the request it was first used for.
         */
        post: operations["readDeviceDevicecheckBits"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/identify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Identify a visitor
         * @description Submits the signal report a client SDK collected and answers with the verdict. There is no second call to make.
         *
         *     A browser, an app, a proxy and a hosted domain receive `IdentifyOut`: the request ID, the state, the `visitor` (`id`, `identifiable`, `is_new`, `confidence`) and the `risk` score and level, which is null when the key withholds it. A secret key called directly from a backend receives `IdentifyBackendOut`: the whole `event`, as `GET /events/{request_id}` reads it.
         *
         *     The client SDKs build and send this request. `signals` is produced by them and is not a public contract. Send an `Idempotency-Key` header, and the same value on every retry, so a retried identification is answered and charged once.
         *
         *     The `X-Request-Id` response header names this HTTP exchange, for support and logs. It is not the `request_id` in the body, which names the identification and is what `GET /events/{request_id}` reads.
         */
        post: operations["identifyVisitor"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/ingest": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Submit from a client SDK
         * @description The one URL the client SDKs and every first-party proxy post to. Forwards the single-pass v3 identification envelope and answers `200` with the verdict, exactly as the identify route answers.
         *
         *     It exists so a proxy can forward everything it receives to a single path of the customer's choosing, with nothing appended that a content blocker could match across sites. An `Idempotency-Key` header is required on every call.
         *
         *     The `X-Request-Id` response header names this HTTP exchange, for support and logs. It is not the `request_id` in the body, which names the identification and is what `GET /events/{request_id}` reads.
         */
        post: operations["submitFromClientSdk"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/key": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Describe the management key
         * @description The organization and role of the key the request was made with. Every other management route names the organization in its path; read it here.
         */
        get: operations["describeManagementKey"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/hosted-domains": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List hosted domains
         * @description `available` says whether hosted domains can be added on this deployment, and `target` is what each one's CNAME points at.
         */
        get: operations["listHostedDomains"];
        put?: never;
        /**
         * Add a hosted domain
         * @description Registers a subdomain of your site for Fingerly to serve the browser SDK on, and asks for its certificate. It becomes `active` once your CNAME to `target` resolves and the certificate is issued. Omit `path` for a random one.
         */
        post: operations["addHostedDomain"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/hosted-domains/{hosted_domain_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove a hosted domain */
        delete: operations["removeHostedDomain"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/hosted-domains/{hosted_domain_id}/check": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Check a hosted domain now */
        post: operations["checkHostedDomainNow"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/projects": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List projects
         * @description Every project of the organization, archived ones included.
         */
        get: operations["listProjects"];
        put?: never;
        /**
         * Create a project
         * @description One project per client app or site keeps its visitors, velocity, keys and data apart from every other project. `name` is 1 to 128 characters and unique in the organization.
         */
        post: operations["createProject"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/projects/{project_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Archive a project
         * @description Revokes the project's keys, so its traffic stops at once, and keeps its data. There is no un-archive.
         */
        delete: operations["archiveProject"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/projects/{project_id}/attestation-credentials": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List a project's Apple and Google credentials
         * @description Metadata only: the Team ID, key ID or Cloud project number, a fingerprint of the public key and the last error the platform returned. The secret is never returned.
         */
        get: operations["listProjectAppleAndGoogleCredentials"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/projects/{project_id}/attestation-credentials/apple": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Upload or replace a project's Apple key
         * @description The key (a .p8 file with DeviceCheck enabled) is used only for this project's apps: to refresh App Attest receipts and, with device_check_enabled, to read and write DeviceCheck bits on your backend's request. It is sealed on arrival and never returned. Owner or admin only.
         */
        put: operations["uploadOrReplaceProjectAppleKey"];
        post?: never;
        /**
         * Delete a project's Apple key
         * @description Takes effect everywhere within ten minutes. Owner or admin only.
         */
        delete: operations["deleteProjectAppleKey"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/projects/{project_id}/attestation-credentials/google-play": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Upload or replace a project's Google service account
         * @description A service account in the Google Cloud project linked to the app in Play Console, used only to decode this project's Play Integrity tokens, within daily_budget decodes a day. Sealed on arrival and never returned. Owner or admin only.
         */
        put: operations["uploadOrReplaceProjectGoogleServiceAccount"];
        post?: never;
        /**
         * Delete a project's Google service account
         * @description Takes effect everywhere within ten minutes. Owner or admin only.
         */
        delete: operations["deleteProjectGoogleServiceAccount"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/projects/{project_id}/installs/{platform}/{install_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Erase the visitor of one app install
         * @description Erases the visitor an iOS or Android app install resolved to in this project, for a data subject's request that names the app and the install rather than a visitor ID. `install_id` is the identifier the Fingerly SDK stored in the app. Visitors are never shared between projects, so this finds the project's visitor and no other; the erasure then proceeds as one by visitor ID, and the answer lists it.
         *
         *     404 `install_not_found` means no stored identity maps to the install, so no data can be linked to it.
         */
        delete: operations["eraseVisitorOfOneAppInstall"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/projects/{project_id}/purge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List a project's purge passes */
        get: operations["listProjectPurgePasses"];
        put?: never;
        /**
         * Delete all of a project's data
         * @description Owner or admin, or an admin management key. Archives the project if it is not archived yet - its keys are revoked at once, so no new data arrives - and deletes all of its data: its archived submissions, its stored identifications and rollups, its visitor identities, the webhook events that name it, its keys' attestation state and its Apple and Google platform credentials. There is no undo.
         *
         *     It runs twice: ten minutes after the request, and again a day after the first pass finished, for anything delivered late. Asking while a pass is pending returns it; asking after the purge finished queues another pass. Usage counts and the project's revoked keys are kept, because invoices and usage reports name them.
         *
         *     `archive_copies_expire_by` is when the last archived copy written before per-project archiving expires.
         */
        post: operations["deleteAllOfProjectData"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/projects/{project_id}/usage": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read one project's metered traffic, per day and per key
         * @description The same report for the keys of one project, for re-billing one client.
         */
        get: operations["readOneProjectMeteredTrafficPerDayAndPerKey"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/proxy-credentials": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List proxy keys */
        get: operations["listProxyKeys"];
        put?: never;
        /**
         * Issue a proxy key
         * @description The response carries `secret` in full, once.
         */
        post: operations["issueProxyKey"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/proxy-credentials/{proxy_credential_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update a proxy key
         * @description Changes the name, the kind, or the path the browser SDK posts to. The key itself is unchanged. Omit `path` for a new random one.
         */
        patch: operations["updateProxyKey"];
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/proxy-credentials/{proxy_credential_id}/revoke": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Revoke a proxy key */
        post: operations["revokeProxyKey"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/risk-weights": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read the organization's risk weights
         * @description One profile per platform, with the shipped defaults beside it. Every key without a profile of its own is scored under these.
         */
        get: operations["readOrganizationRiskWeights"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/risk-weights/{platform}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Save the organization's risk weights for a platform
         * @description Every field is optional. Send the `revision` a read returned to be refused with 409 if someone saved in between. Applies to the next identification.
         */
        put: operations["saveOrganizationRiskWeightsPlatform"];
        post?: never;
        /** Restore the default risk weights for a platform */
        delete: operations["restoreDefaultRiskWeightsPlatform"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/sdk-keys": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List SDK keys
         * @description Every public and secret key the organization holds, in every environment, revoked keys included. Secrets are never returned after issue.
         */
        get: operations["listSdkKeys"];
        put?: never;
        /**
         * Issue an SDK key
         * @description `kind` is public or secret, and `environment` is production, staging or development. A public key needs at least one allowed origin; a secret key may have none. The response carries `secret` in full, once.
         */
        post: operations["issueSdkKey"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/sdk-keys/{sdk_key_id}/apps": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Replace the native apps a public key may be used from
         * @description Replaces each list: Android package names, SHA-256 signing certificate digests in hex, and Apple app IDs (Team ID, a dot, the bundle identifier). An empty list means not configured.
         */
        put: operations["replaceNativeAppsPublicKeyMayBeUsedFrom"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/sdk-keys/{sdk_key_id}/client-response": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Set what a key's public callers are told
         * @description With `hide_score` true, a browser, an app, a proxy and a hosted domain using this key get `risk: null` in the answer. The event is still scored and stored, and a secret key called directly, the event read, webhooks and the dashboard still see everything. Takes effect on the next request.
         */
        put: operations["setWhatKeyPublicCallersAreTold"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/sdk-keys/{sdk_key_id}/origins": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Replace a public key's allowed origins
         * @description Replaces the whole list. An origin is a scheme, a host and an optional port. An empty list refuses every browser request.
         */
        put: operations["replacePublicKeyAllowedOrigins"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/sdk-keys/{sdk_key_id}/revoke": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Revoke an SDK key
         * @description Refuses the key from the next request on. There is no un-revoke.
         */
        post: operations["revokeSdkKey"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/sdk-keys/{sdk_key_id}/risk-weights": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read an SDK key's risk weights
         * @description A platform the key has not overridden answers with the organization's values and `stored` false.
         */
        get: operations["readSdkKeyRiskWeights"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/sdk-keys/{sdk_key_id}/risk-weights/{platform}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Save an SDK key's risk weights for a platform
         * @description Overrides the organization's profile for this key alone.
         */
        put: operations["saveSdkKeyRiskWeightsPlatform"];
        post?: never;
        /**
         * Remove an SDK key's risk weights for a platform
         * @description The key follows the organization's profile again.
         */
        delete: operations["removeSdkKeyRiskWeightsPlatform"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/usage": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read metered traffic, per day and per key
         * @description The organization's usage, as the console's usage screen reads it: whole UTC days, half-open, `scope` all, live or test, with billed amounts and settled days.
         */
        get: operations["readMeteredTrafficPerDayAndPerKey"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/visitor-erasures": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List visitor erasures
         * @description The last hundred erasures, newest first, each pending or done.
         */
        get: operations["listVisitorErasures"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/visitors/{visitor_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Erase a visitor
         * @description Erases everything this platform holds about one visitor. The identity goes at once, with the webhook events that name the visitor, so a device that comes back is a new visitor from that moment. The stored identifications, their deferred reports and the archived submissions follow within the hour, and the erasure's status turns from `pending` to `done`.
         *
         *     Asking again while one is pending returns that one. An identifier this organization never saw is accepted and erases nothing. Counts already folded into the dashboards are kept: they hold no identifier. Backups age out on their own thirty-day schedule.
         */
        delete: operations["eraseVisitor"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/webhook-deliveries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List webhook delivery attempts */
        get: operations["listWebhookDeliveryAttempts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/webhooks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List webhook endpoints */
        get: operations["listWebhookEndpoints"];
        put?: never;
        /**
         * Create a webhook endpoint
         * @description The response carries the signing secret in full, once.
         */
        post: operations["createWebhookEndpoint"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/webhooks/{webhook_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete a webhook endpoint */
        delete: operations["deleteWebhookEndpoint"];
        options?: never;
        head?: never;
        /**
         * Update a webhook endpoint
         * @description Send only the fields to change. `paused` pauses or resumes the endpoint.
         */
        patch: operations["updateWebhookEndpoint"];
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/webhooks/{webhook_id}/redeliver": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Redeliver an event to a webhook endpoint */
        post: operations["redeliverEventWebhookEndpoint"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/webhooks/{webhook_id}/rotate-secret": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Rotate a webhook endpoint's signing secret
         * @description The new secret is returned once. The previous secret keeps signing deliveries for `previous_secret_valid_hours`, 24 by default and at most 168.
         */
        post: operations["rotateWebhookEndpointSigningSecret"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/organizations/{organization_id}/webhooks/{webhook_id}/test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Send a test event to a webhook endpoint */
        post: operations["sendTestEventWebhookEndpoint"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/management/signals/catalogue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List signals
         * @description Every signal group and the signals in it, with the platforms each applies to. The vocabulary the weights routes are written in.
         */
        get: operations["listSignals"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export interface webhooks {
    "identification.completed": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * An identification finished
         * @description Sent for every finished identification. data is the event object, as GET /events/{request_id} answers it.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["WebhookEventOut"];
                };
            };
            responses: {
                /** @description Any 2xx status acknowledges the delivery; anything else is retried. */
                "2XX": {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "identification.refused": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * An identification was refused
         * @description Sent when a request was refused before it was identified, at most once a second per key and reason; suppressed counts the refusals folded into this one.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["WebhookRefusedOut"];
                };
            };
            responses: {
                /** @description Any 2xx status acknowledges the delivery; anything else is retried. */
                "2XX": {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "visitor.suspect": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * A visitor scored high
         * @description Sent when an identification's risk level is high, with the same data as identification.completed. A subscriber to both receives the event twice; subscribe to one.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["WebhookEventOut"];
                };
            };
            responses: {
                /** @description Any 2xx status acknowledges the delivery; anything else is retried. */
                "2XX": {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export interface components {
    schemas: {
        AIAgentOut: {
            /** @description True when the agent named itself */
            declared: boolean;
            /**
             * @description The agent's fixed identifier, such as gptbot or chatgpt-agent: the value to compare against, through your SDK's AI agent constants. Present when declared is true. It names a claim: check verification.result before trusting it. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            id?: "gptbot" | "oai-searchbot" | "chatgpt-user" | "chatgpt-agent" | "claude-agent" | "claude-user" | "claude-searchbot" | "claudebot" | "claude-web" | "anthropic-ai" | "google-agent" | "google-notebooklm" | "gemini-deep-research" | "google-cloudvertexbot" | "perplexity-user" | "perplexitybot" | "meta-externalfetcher" | "meta-externalagent" | "meta-webindexer" | "amzn-user" | "amzn-searchbot" | "amazonbot" | "mistralai-user" | "duckassistbot" | "bytespider" | "ccbot" | "youbot" | "diffbot" | "cohere-ai" | "timpibot" | "omgili" | "imagesiftbot" | "ai2bot" | "browserbase" | "anchor-browser";
            /** @description The agent's name as its operator writes it, such as GPTBot or ChatGPT agent. Display text that can change: compare id instead */
            name: string;
            /**
             * @description The fixed identifier of the company that operates the agent, such as openai, anthropic or google. Present when declared is true. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            provider?: "openai" | "anthropic" | "google" | "perplexity" | "meta" | "amazon" | "mistral-ai" | "duckduckgo" | "bytedance" | "common-crawl" | "you-com" | "diffbot" | "cohere" | "timpi" | "webz-io" | "imagesift" | "allen-institute-for-ai" | "browserbase" | "anchor-browser";
            /** @description The company's name as it writes it, such as OpenAI. Display text: compare provider instead */
            provider_name: string;
            /**
             * @description What the operator says the traffic is for: training (collecting content to train models), search (indexing for an AI answer or search product), user_fetch (reading a page a person asked an assistant to read) or agent (driving a browser on a person's behalf). New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            purpose: "training" | "search" | "user_fetch" | "agent";
            /**
             * @description Where the agent runs: provider_cloud (the operator's own infrastructure), hosted_browser (a third party's cloud browser) or user_device (a person's own browser). New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            runtime: "provider_cloud" | "hosted_browser" | "user_device";
            /** @description How the agent's claimed identity was checked, and what that found */
            verification: components["schemas"]["AIVerificationOut"];
        };
        AIVerificationOut: {
            /**
             * @description Which check confirmed the claim: signature, ip_list, reverse_dns, or none when it could not be confirmed. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            method: "signature" | "ip_list" | "reverse_dns" | "none";
            /**
             * @description pass (the claim held), fail (it was checked and did not hold) or not_attempted. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            result: "pass" | "fail" | "not_attempted";
        };
        AgentSightingIn: {
            /** @description The client's address from the server's trusted socket or edge header: one IPv4 or IPv6 literal, never a forwarded list */
            client_ip: string;
            /**
             * Format: int64
             * @description How many times this exact request was served since the last report, this one included; 1 when absent, at most 1000000
             */
            count?: number;
            /** @description The Host the request was sent to, which a signing agent signs. At most 4096 bytes */
            host?: string;
            /** @description The request method; GET when absent. At most 4096 bytes */
            method?: string;
            /** @description The Signature header, when the request had one. At most 4096 bytes */
            signature?: string;
            /** @description The Signature-Agent header, when the request had one. At most 4096 bytes */
            signature_agent?: string;
            /** @description The Signature-Input header, when the request had one. At most 4096 bytes */
            signature_input?: string;
            /** @description The request's User-Agent header, as received; empty when it had none. At most 4096 bytes */
            user_agent: string;
        };
        AgentSightingOut: {
            /** @description The agent's name where the server knows it, such as GPTBot or Googlebot. Absent for a person's browser */
            agent?: string;
            /** @description Present when visitor_kind is ai_bot: who operates the agent, what its traffic is for, and whether its claim was confirmed */
            ai?: components["schemas"]["AIAgentOut"] | null;
            /**
             * Format: int64
             * @description Seconds this answer may be reused for the exact same user agent, address and Signature-Agent; 0 for a request carrying Signature and Signature-Input, and for a request the server could not use
             */
            ttl: number;
            /**
             * @description human, ai_bot, automation or search_crawler; unknown for a request the server could not use (a field over its limit, an address that is not one literal, or a count over 1000000), which is neither classified nor counted. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            visitor_kind: "human" | "ai_bot" | "automation" | "search_crawler" | "unknown";
        };
        AgentSightingsIn: {
            /** @description The requests, at most 200. Each is answered in the same position of the answer's items */
            items?: components["schemas"]["AgentSightingIn"][];
        };
        AgentSightingsOut: {
            /** @description One answer per reported request, in the same order */
            items: components["schemas"]["AgentSightingOut"][];
            /** @description Names the classification rules; when it changes, drop every remembered answer */
            rules_version: string;
        };
        AttestEnvelope: {
            /** @description Base64 CBOR App Attest assertion object */
            assertion?: string;
            /** @description Base64 CBOR App Attest attestation object */
            attestation_object?: string;
            /** @description Base64 DER X.509 certificate chain for Android key registration */
            certificate_chain?: string[];
            /** @description Stateless server-signed challenge ticket */
            challenge: string;
            /** @description Optional standard Base64 Apple DeviceCheck token, at most 4 KiB decoded, bound into statementDigest. Held for one hour and spent by POST /events/{request_id}/device-check/query */
            device_token?: string;
            /** @description Optional second standard Base64 Apple DeviceCheck token, at most 4 KiB decoded, bound into statementDigest. Held for one hour and spent by PUT /events/{request_id}/device-check */
            device_token_write?: string;
            /** @description Canonical 36-char lowercase UUIDv4 matching sources.identity.value.install_id */
            install_id: string;
            /** @description Base64 App Attest key ID (iOS) or 64-char hex SPKI SHA-256 (Android) */
            key_id?: string;
            /** @description app_attest_register, app_attest_assert, android_key_register, or android_key_assert */
            mode: string;
            /** @description Optional Google Play Integrity token with requestHash equal to hex(statementDigest) */
            play_integrity_token?: string;
            /** @description iOS, app_attest_register only: standard Base64 CBOR App Attest assertion by the previous confirmed key (prev_key_id) with clientDataHash equal to statementDigest */
            prev_assertion?: string;
            /** @description Optional key ID of the previous confirmed key: 64-char hex (Android) or standard Base64 App Attest key ID (iOS, app_attest_register only) */
            prev_key_id?: string;
            /** @description Optional Base64 ASN.1 DER signature by retiring Android key over identical framedPreimage */
            prev_signature?: string;
            /**
             * Format: int64
             * @description Inline Android lease renewal attempt counter (0 or 1)
             */
            reattest_attempt?: number;
            /** @description Base64 ASN.1 DER SHA256withECDSA signature over framedPreimage */
            signature?: string;
        };
        AttestationChallengeOut: {
            /** @description Whether this key has an Apple app ID configured for App Attest */
            app_attest?: boolean;
            /** @description Base64-encoded one-use attestation nonce */
            challenge: string;
            /** @description Whether to send a DeviceCheck token with the App Attest evidence */
            device_check?: boolean;
            /** @description The project's 32-byte name digest salt, unpadded base64url. The SDK caches it per SDK key and sends each name digest as the first 16 bytes of HMAC-SHA256(salt, name) in hex, with digest_salt_id. Absent when the server has none to give; the SDK then uses 32 zero bytes */
            digest_salt?: string;
            /**
             * Format: date-time
             * @description When the nonce becomes unusable
             */
            expires_at: string;
            /** @description Whether to send a Play Integrity token bound to this challenge */
            play_integrity?: boolean;
        };
        AttestationCredentialOut: {
            /** @description Google only */
            client_email?: string;
            /**
             * Format: int64
             * @description Google only
             */
            cloud_project_number?: number;
            /** Format: date-time */
            created_at: string;
            /**
             * Format: int64
             * @description Google only
             */
            daily_budget?: number;
            /** @description Apple only */
            device_check_enabled?: boolean;
            /** @description Lowercase hex SHA-256 of the public key, to recognise the key without the secret */
            fingerprint: string;
            /** @description Apple only */
            key_id?: string;
            /** @description A short token for the last refusal from Apple or Google, such as apple-401 */
            last_error?: string;
            /** Format: date-time */
            last_error_at?: string | null;
            /** Format: date-time */
            last_used_at?: string | null;
            /** @description apple or google-play */
            provider: string;
            /** @description Apple only */
            team_id?: string;
            /** Format: date-time */
            updated_at: string;
        };
        AttestationCredentialsOut: {
            credentials: components["schemas"]["AttestationCredentialOut"][];
        };
        ClientRisk: {
            /**
             * @description low, medium or high, against the project's threshold. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            level: "low" | "medium" | "high";
            /**
             * Format: int64
             * @description The weighted sum of the signals that counted, 0 to 65,535
             */
            score: number;
        };
        ClientVisitor: {
            /**
             * Format: int64
             * @description How sure the identification is, 0 to 100; 0 when identifiable is false
             */
            confidence: number;
            /** @description Who this visitor is, stable across their visits. Null when identifiable is false */
            id: string | null;
            /** @description False when the report carried too little to identify anyone */
            identifiable: boolean;
            /** @description Whether this is the first time this visitor has been seen */
            is_new: boolean;
        };
        CreatedWebhookOut: {
            endpoint: components["schemas"]["WebhookEndpointOut"];
            secret: string;
        };
        DeviceCheckQueryOut: {
            bit0: boolean;
            bit1: boolean;
            /** @description False when Apple holds no bits for the device */
            found: boolean;
            /** @description When the bits last changed, YYYY-MM */
            last_update?: string;
        };
        DeviceCheckWriteOut: {
            bit0?: boolean | null;
            bit1?: boolean | null;
        };
        ErrorBody: {
            code: string;
            details?: components["schemas"]["ErrorDetail"][];
            message: string;
            /** Format: int64 */
            status: number;
        };
        ErrorDetail: {
            field: string;
            issue: string;
            location: string;
        };
        ErrorResponse: {
            error: components["schemas"]["ErrorBody"];
            request_id?: string;
        };
        EventAI: {
            /** @description True when the agent named itself */
            declared: boolean;
            /**
             * @description The agent's fixed identifier, such as chatgpt-agent: the value to compare. Null when declared is false. New values can be added within API v1, so accept values not listed here.
             * @enum {string|null}
             */
            id: "gptbot" | "oai-searchbot" | "chatgpt-user" | "chatgpt-agent" | "claude-agent" | "claude-user" | "claude-searchbot" | "claudebot" | "claude-web" | "anthropic-ai" | "google-agent" | "google-notebooklm" | "gemini-deep-research" | "google-cloudvertexbot" | "perplexity-user" | "perplexitybot" | "meta-externalfetcher" | "meta-externalagent" | "meta-webindexer" | "amzn-user" | "amzn-searchbot" | "amazonbot" | "mistralai-user" | "duckassistbot" | "bytespider" | "ccbot" | "youbot" | "diffbot" | "cohere-ai" | "timpibot" | "omgili" | "imagesiftbot" | "ai2bot" | "browserbase" | "anchor-browser" | null;
            /** @description The agent's name as its operator writes it. Display text: compare id instead */
            name: string;
            /**
             * @description The fixed identifier of the company behind the agent, such as openai. Null when declared is false. New values can be added within API v1, so accept values not listed here.
             * @enum {string|null}
             */
            provider: "openai" | "anthropic" | "google" | "perplexity" | "meta" | "amazon" | "mistral-ai" | "duckduckgo" | "bytedance" | "common-crawl" | "you-com" | "diffbot" | "cohere" | "timpi" | "webz-io" | "imagesift" | "allen-institute-for-ai" | "browserbase" | "anchor-browser" | null;
            /** @description The company's name as it writes it. Display text: compare provider instead */
            provider_name: string;
            /**
             * @description What the operator says the traffic is for: training, search, user_fetch or agent. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            purpose: "training" | "search" | "user_fetch" | "agent";
            /**
             * @description Where the agent runs: provider_cloud, hosted_browser or user_device. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            runtime: "provider_cloud" | "hosted_browser" | "user_device";
            /** @description How the agent's claimed identity was checked, and what that found */
            verification: components["schemas"]["EventAIVerification"];
        };
        EventAIVerification: {
            /**
             * @description Which check confirmed the claim: signature, ip_list, reverse_dns, or none. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            method: "signature" | "ip_list" | "reverse_dns" | "none";
            /**
             * @description pass, fail or not_attempted. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            result: "pass" | "fail" | "not_attempted";
        };
        EventASN: {
            /** @description The network's name. Null when unknown */
            name: string | null;
            /**
             * Format: int64
             * @description The AS number, such as 3320
             */
            number: number;
        };
        EventDevice: {
            /** @description The browser or app that sent the report. Null when unknown */
            agent: components["schemas"]["EventDeviceAgent"] | null;
            /**
             * @description desktop, mobile, tablet or server. Null when unknown. New values can be added within API v1, so accept values not listed here.
             * @enum {string|null}
             */
            kind: "desktop" | "mobile" | "tablet" | "server" | null;
            /**
             * @description The operating system, without a release. Null when unknown. New values can be added within API v1, so accept values not listed here.
             * @enum {string|null}
             */
            os: "Android" | "ChromeOS" | "iOS" | "Linux" | "macOS" | "Windows" | null;
            /**
             * @description What the report was scored as: web, android or ios. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            platform: "web" | "android" | "ios";
        };
        EventDeviceAgent: {
            /** @description The browser or app by name, such as Chrome or iOS App. Accept values not listed in the documentation */
            name: string;
            /** @description The browser's major version. Null on an app */
            version: string | null;
        };
        EventFiredSignal: {
            /**
             * @description How sure the signal is: low, medium or high. Null when it carries none. New values can be added within API v1, so accept values not listed here.
             * @enum {string|null}
             */
            confidence: "low" | "medium" | "high" | null;
            /**
             * @description The signal, such as vpn_public. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            signal: "incognito" | "private_recurrence" | "tampering" | "antidetect_browser" | "automation" | "fetch_metadata_missing" | "web_ticket_missing" | "web_ticket_invalid" | "bad_bot" | "ai_spoofed" | "device_farm" | "high_activity" | "virtual_machine" | "fingerprint_suppressed" | "identity_obfuscated" | "embedded_web_view" | "privacy_settings" | "remote_control" | "developer_tools" | "geo_mismatch" | "device_inconsistent" | "report_incomplete" | "vpn_public" | "vpn_os_mismatch" | "vpn_relay" | "vpn_low_confidence" | "vpn_medium_confidence" | "vpn_high_confidence" | "tor" | "proxy" | "residential_proxy" | "residential_proxy_low_confidence" | "residential_proxy_medium_confidence" | "residential_proxy_high_confidence" | "ip_blocklist_email_spam" | "ip_blocklist_attack_source" | "ip_abuser" | "datacenter_ip" | "bogon_ip" | "anycast_ip" | "emulator" | "root_apps" | "bootloader_unlocked" | "app_cloner" | "play_device_integrity_failed" | "play_app_unrecognized" | "device_activity_high" | "device_activity_very_high" | "instrumentation" | "mitm_attack" | "active_call" | "attestation_failed" | "attestation_missing" | "attestation_downgrade" | "probe_errors" | "custom_root_ca" | "secondary_user_profile" | "private_profile" | "vpn_mobile" | "jailbreak" | "simulator" | "repeated_reinstall";
            /**
             * Format: int64
             * @description What this signal added to the score, as weighted when the event was scored
             */
            weight: number;
        };
        EventListOut: {
            /** Format: int64 */
            page: number;
            /** Format: int64 */
            page_size: number;
            rows: components["schemas"]["EventObject"][];
        };
        EventLocation: {
            /** @description ISO 3166 two letter country code */
            country_code: string;
            /** @description The country's English name */
            country_name: string;
        };
        EventNetwork: {
            /**
             * @description The kind of anonymizing network the address belongs to: tor, relay, vpn, proxy or hosting, or none for an ordinary one. Null when the address could not be classified. New values can be added within API v1, so accept values not listed here.
             * @enum {string|null}
             */
            anonymity: "tor" | "relay" | "vpn" | "proxy" | "hosting" | "none" | null;
            /** @description The autonomous system announcing the address. Null when unknown */
            asn: components["schemas"]["EventASN"] | null;
            /** @description The network the request came from: an IPv4 /24 or an IPv6 /40, never the address */
            ip_network: string;
            /** @description The country the address is in. Null when unknown */
            location: components["schemas"]["EventLocation"] | null;
        };
        EventObject: {
            /** @description What the report came from */
            device: components["schemas"]["EventDevice"];
            /**
             * @description The environment of the key that sent the report. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            environment: "production" | "staging" | "development";
            /** @description What is known about the address. Null when the address was unusable */
            network: components["schemas"]["EventNetwork"] | null;
            /** @description When the identification happened, RFC 3339 in UTC with milliseconds */
            occurred_at: string;
            /** @description The page origin a browser sent, such as https://shop.example.com. Null when there was none, as from an app */
            origin: string | null;
            /** @description The page the report came from. Null when the report named none */
            page: components["schemas"]["EventPage"] | null;
            /** @description The project of the key that sent the report */
            project_id: string;
            /** @description Identifies this identification; what GET /events/{request_id} reads */
            request_id: string;
            /** @description The score and its level. Null when the event was not scored */
            risk: components["schemas"]["EventRisk"] | null;
            /** @description The SDK that sent the report and the key it used */
            sdk: components["schemas"]["EventSDK"];
            /** @description Every signal group and what it found. Null when the event was not scored */
            signals: components["schemas"]["EventSignals"] | null;
            /**
             * @description enriched, or unavailable when the address could not be looked up. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            state: "enriched" | "unavailable";
            /**
             * @description Why the event is unavailable, as a short stable token. Null when state is enriched. New values can be added within API v1, so accept values not listed here.
             * @enum {string|null}
             */
            state_reason: "no-ip-database" | "client-address-unusable" | "ip-database-not-loaded" | "ip-database-record-unreadable" | "no-enricher-configured" | "unknown" | null;
            /** @description The tag the SDK was given, echoed back. Null when none was set */
            tag: string | null;
            /** @description How often this visitor and this address were identified, over three windows. Null when nothing was counted */
            velocity: components["schemas"]["EventVelocity"] | null;
            /** @description Who the visitor is */
            visitor: components["schemas"]["EventVisitor"];
        };
        EventPage: {
            /** @description The page's host */
            host: string;
            /** @description The page's path; / when the report named only a host */
            path: string;
        };
        EventReadOut: {
            /** @description When the event was first consumed with POST /events/{request_id}/consume, RFC 3339 in UTC. Null while it has not been */
            consumed_at: string | null;
            /** @description What Fingerly keeps of the submission, present when has_document is true: the schema, request id, time, SDK, IP network, the city-level IP answer, the risk score and triggers, attestation and the velocity decisions. Never the raw signals, the user agent or the address. Its contents are not a public contract. */
            document: Record<string, never> | null;
            /** @description The identification */
            event: components["schemas"]["EventObject"];
            /** @description Whether the archived submission can be read now: false until it has been archived */
            has_document: boolean;
        };
        EventRisk: {
            /**
             * @description low, medium or high, against the project's threshold. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            level: "low" | "medium" | "high";
            /**
             * Format: int64
             * @description The weighted sum of the signals that counted, 0 to 65,535
             */
            score: number;
            /**
             * Format: int64
             * @description The project's threshold the level was set against. Null on an event recorded before it was kept
             */
            threshold: number | null;
        };
        EventSDK: {
            /** @description The SDK key the report was sent with */
            key_id: string;
            /**
             * @description The SDK that sent the report: web, ios, android, or a bridge such as react-native-ios. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            platform: "web" | "ios" | "android" | "react-native-ios" | "react-native-android" | "flutter-ios" | "flutter-android" | "lynx-ios" | "lynx-android";
            /** @description The SDK's version */
            version: string;
        };
        EventSignalGroup: {
            /**
             * @description How sure the group's strongest signal is: low, medium or high. Null unless result is found. New values can be added within API v1, so accept values not listed here.
             * @enum {string|null}
             */
            confidence: "low" | "medium" | "high" | null;
            /** @description The signals that counted in this group, each with its weight. Empty unless result is found */
            fired: components["schemas"]["EventFiredSignal"][];
            /** @description True when the group was answered with part of what it reads */
            partial: boolean;
            /**
             * @description Why the group was not checked. Null unless result is not_checked. New values can be added within API v1, so accept values not listed here.
             * @enum {string|null}
             */
            reason: "no_history" | "learning" | "not_in_report" | "not_supported" | null;
            /**
             * @description found, not_found or not_checked. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            result: "found" | "not_found" | "not_checked";
        };
        /** @description One key per signal group on every event; a group the event did not record is null. A group added later appears as one more key with the same shape. */
        EventSignals: {
            active_call: components["schemas"]["EventSignalGroup"] | null;
            android_emulator: components["schemas"]["EventSignalGroup"] | null;
            attestation_failed: components["schemas"]["EventSignalGroup"] | null;
            attestation_missing: components["schemas"]["EventSignalGroup"] | null;
            bootloader_unlocked: components["schemas"]["EventSignalGroup"] | null;
            bot: components["schemas"]["EventSignalGroup"] | null;
            browser_tampering: components["schemas"]["EventSignalGroup"] | null;
            cloned_app: components["schemas"]["EventSignalGroup"] | null;
            custom_root_ca: components["schemas"]["EventSignalGroup"] | null;
            datacenter_proxy: components["schemas"]["EventSignalGroup"] | null;
            developer_tools: components["schemas"]["EventSignalGroup"] | null;
            device_farm: components["schemas"]["EventSignalGroup"] | null;
            device_inconsistent: components["schemas"]["EventSignalGroup"] | null;
            embedded_web_view: components["schemas"]["EventSignalGroup"] | null;
            fingerprint_suppressed: components["schemas"]["EventSignalGroup"] | null;
            high_activity: components["schemas"]["EventSignalGroup"] | null;
            identity_obfuscated: components["schemas"]["EventSignalGroup"] | null;
            incognito_mode: components["schemas"]["EventSignalGroup"] | null;
            instrumentation_detected: components["schemas"]["EventSignalGroup"] | null;
            ios_simulator: components["schemas"]["EventSignalGroup"] | null;
            ip_blocklist: components["schemas"]["EventSignalGroup"] | null;
            ip_reputation: components["schemas"]["EventSignalGroup"] | null;
            jailbroken_device: components["schemas"]["EventSignalGroup"] | null;
            location_spoofing: components["schemas"]["EventSignalGroup"] | null;
            mitm_attack: components["schemas"]["EventSignalGroup"] | null;
            network_anomaly: components["schemas"]["EventSignalGroup"] | null;
            privacy_settings: components["schemas"]["EventSignalGroup"] | null;
            private_profile: components["schemas"]["EventSignalGroup"] | null;
            remote_control: components["schemas"]["EventSignalGroup"] | null;
            report_incomplete: components["schemas"]["EventSignalGroup"] | null;
            residential_proxy: components["schemas"]["EventSignalGroup"] | null;
            rooted_device: components["schemas"]["EventSignalGroup"] | null;
            secondary_user_profile: components["schemas"]["EventSignalGroup"] | null;
            tor: components["schemas"]["EventSignalGroup"] | null;
            virtual_machine: components["schemas"]["EventSignalGroup"] | null;
            vpn: components["schemas"]["EventSignalGroup"] | null;
        } & {
            [key: string]: components["schemas"]["EventSignalGroup"] | null;
        };
        EventVelocity: {
            /** @description The hour up to and including this event */
            hours_1: components["schemas"]["EventVelocityWindow"];
            /** @description The 24 hours up to and including this event */
            hours_24: components["schemas"]["EventVelocityWindow"];
            /** @description The 5 minutes up to and including this event */
            minutes_5: components["schemas"]["EventVelocityWindow"];
        };
        EventVelocityWindow: {
            /**
             * Format: int64
             * @description Countries this visitor was seen from. Null when not counted
             */
            distinct_countries: number | null;
            /**
             * Format: int64
             * @description Networks this visitor was seen from. Null when not counted
             */
            distinct_networks: number | null;
            /**
             * Format: int64
             * @description Identifications of this visitor. Null when not counted
             */
            events: number | null;
            /**
             * Format: int64
             * @description Identifications from this address, by anyone. Null when not counted
             */
            ip_events: number | null;
        };
        EventVisitor: {
            /** @description The AI agent, when kind is ai_bot. Null otherwise */
            ai: components["schemas"]["EventAI"] | null;
            /**
             * Format: int64
             * @description How sure the identification is, 0 to 100; 0 when identifiable is false
             */
            confidence: number;
            /** @description When this visitor was first seen, RFC 3339 in UTC. Null when identifiable is false or the time was not recorded */
            first_seen_at: string | null;
            /** @description Who this visitor is, stable across their visits. Null when identifiable is false */
            id: string | null;
            /** @description False when the report carried too little to identify anyone */
            identifiable: boolean;
            /** @description Whether this is the first time this visitor has been seen; false when identifiable is false */
            is_new: boolean;
            /**
             * @description human, ai_bot, automation or search_crawler. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            kind: "human" | "ai_bot" | "automation" | "search_crawler";
            /** @description When this visitor was seen before this event, RFC 3339 in UTC. Null on a first visit */
            last_seen_at: string | null;
        };
        HostedDomainOut: {
            /** Format: date-time */
            activated_at?: string | null;
            /** Format: date-time */
            checked_at?: string | null;
            /** Format: date-time */
            created_at: string;
            hostname: string;
            id: string;
            path: string;
            /** @description What is holding the certificate up, in the provider's words */
            problem?: string;
            /** @description pending, active or failed */
            status: string;
        };
        HostedDomainsOut: {
            /** @description Whether hosted domains can be added on this deployment */
            available: boolean;
            domains: components["schemas"]["HostedDomainOut"][];
            /** @description What each hosted domain's CNAME points at */
            target?: string;
        };
        IdentifyBackendOut: {
            /** @description As on the client contract */
            attest_key_id: string | null;
            /**
             * @description As on the client contract. New values can be added within API v1, so accept values not listed here.
             * @enum {string|null}
             */
            attest_key_status: "registered" | "valid" | "rekey_required" | "rejected" | null;
            /** @description True when this submission was answered before and this is the first answer again */
            duplicate: boolean;
            /** @description The identification. Null on a replay of a submission whose first answer was not kept as an event */
            event: components["schemas"]["EventObject"] | null;
            /** @description As on the client contract */
            next_attestation: components["schemas"]["AttestationChallengeOut"] | null;
            /** @description As on the client contract */
            next_mark: string | null;
            /** @description As on the client contract */
            next_seal: components["schemas"]["WebSealOut"] | null;
            /** @description As on the client contract */
            next_ticket: components["schemas"]["WebTicketOut"] | null;
            /** @description Identifies this submission */
            request_id: string;
        };
        IdentifyIn: {
            /** @description Hardware attestation envelope bound to raw signals bytes (v3 native SDKs) */
            attest?: components["schemas"]["AttestEnvelope"] | null;
            /**
             * @description Native only, and only without attest: why the SDK sent no attestation. One of not_offered, unsupported, challenge_unavailable, key_error, timeout, backoff, install_unavailable. Diagnostic; it never lowers the score
             * @enum {string}
             */
            attest_skipped?: "not_offered" | "unsupported" | "challenge_unavailable" | "key_error" | "timeout" | "backoff" | "install_unavailable";
            /** @description Web only, with continuity device: at most 40 pairs of numbers the SDK measures while the page is open. Used for this answer and not stored. Malformed readings are ignored */
            clock?: number[][];
            /**
             * @description The SDK's consent state; must be granted, or the request is refused with consent_required
             * @enum {string}
             */
            consent?: "granted";
            /** @description Web only: session asks for next_seal with an identified answer, which the page keeps for the life of its tab and sends back as seal. device also asks for next_mark, which the page keeps in its storage and sends back as mark; browsers it does not apply to are answered as with session. Omitted, neither is issued and the page keeps nothing */
            continuity?: string;
            /** @description Web only, with continuity device: the next_mark this browser last received. Bound to the project and the page origin. One that does not verify is ignored */
            mark?: string;
            /** @description Empty for a report. ticket asks for a web freshness ticket instead: a public key on the web only, with a body of v, op and sdk, answered 200 with ticket and expires_at, never charged */
            op?: string;
            /** @description Which SDK collected these signals */
            sdk?: components["schemas"]["SDKInfo"];
            /** @description Web only, with continuity session: the next_seal of the previous answer in this tab. Bound to the project, the page origin and the browser's profile, valid for 30 minutes and renewed by each answer for at most 12 hours. One that does not verify is ignored */
            seal?: string;
            /** @description The platform-specific signals the SDK collected */
            signals?: {
                [key: string]: unknown;
            };
            /** @description An opaque value echoed back on the event and kept in long-lived rollups. A label for your own systems, such as a client or app name; never a personal identifier (user ID, email, install ID or advertising ID). A value holding a control character (U+0000 to U+001F, U+007F) is refused with invalid_request */
            tag?: string;
            /** @description Web only: the freshness ticket from a ticket request or the previous answer's next_ticket. Single use, bound to the key and page origin, valid for 300 seconds. A native report carrying one is refused with invalid_request */
            ticket?: string;
            /** @description Web only, next to a ticket whose answer carried pow_bits: the smallest decimal nonce n, from 0 up, such that SHA-256(ticket || ':' || n) starts with at least pow_bits zero bits */
            ticket_pow?: string;
            /**
             * Format: int64
             * @description Web only, with continuity device: one whole number the SDK measures while the page is open. Used for this answer and not stored with the event. One that cannot be used is ignored
             */
            touch?: number | null;
            /** @description Web only, with continuity device: at most 8 triples of numbers the SDK measures. Used for this answer and not stored with the event. Malformed readings are ignored */
            uptime?: number[][];
            /**
             * Format: int64
             * @description Wire envelope version. Must equal 3.
             */
            v?: number;
        };
        IdentifyOut: {
            /** @description Native only, set whenever attest was sent: the key_id the server evaluated, copied from attest.key_id */
            attest_key_id: string | null;
            /**
             * @description Native only, set when attest was sent and the key could be checked: registered (the key was verified, stored and owns the install), valid (an assertion verified against a stored key), rekey_required (the key is unknown or expired), rejected (attestation failed). Null when it could not be checked: keep the key as it is. New values can be added within API v1, so accept values not listed here.
             * @enum {string|null}
             */
            attest_key_status: "registered" | "valid" | "rekey_required" | "rejected" | null;
            /** @description True when this submission was answered before and this is the first answer again */
            duplicate: boolean;
            /** @description Native only: a fresh attestation challenge ticket and offer flags for the next submission. Null when none is issued */
            next_attestation: components["schemas"]["AttestationChallengeOut"] | null;
            /** @description Web only, when the report asked for continuity device: the device mark to keep and send as mark from now on. Null when the mark the report carried stays valid */
            next_mark: string | null;
            /** @description Web only, when the report asked for continuity session and a private window was identified: the session seal to send as seal on the next report from this tab. Null otherwise */
            next_seal: components["schemas"]["WebSealOut"] | null;
            /** @description Web only: a fresh freshness ticket for the next report from this page, so it needs no ticket request. Null when none is issued */
            next_ticket: components["schemas"]["WebTicketOut"] | null;
            /** @description Identifies this submission */
            request_id: string;
            /** @description The score and its level. Null when the event was not scored, or when the key withholds the score from browsers and apps */
            risk: components["schemas"]["ClientRisk"] | null;
            /**
             * @description enriched, or unavailable when the address could not be looked up. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            state: "enriched" | "unavailable";
            /** @description Who the visitor is */
            visitor: components["schemas"]["ClientVisitor"];
        };
        IngestIn: {
            /** @description Hardware attestation envelope bound to raw signals bytes (v3 native SDKs) */
            attest?: components["schemas"]["AttestEnvelope"] | null;
            /**
             * @description Native only, and only without attest: why the SDK sent no attestation. One of not_offered, unsupported, challenge_unavailable, key_error, timeout, backoff, install_unavailable. Diagnostic; it never lowers the score
             * @enum {string}
             */
            attest_skipped?: "not_offered" | "unsupported" | "challenge_unavailable" | "key_error" | "timeout" | "backoff" | "install_unavailable";
            /** @description Web only, with continuity device: at most 40 pairs of numbers the SDK measures while the page is open. Used for this answer and not stored. Malformed readings are ignored */
            clock?: number[][];
            /**
             * @description The SDK's consent state; must be granted, or the request is refused with consent_required
             * @enum {string}
             */
            consent?: "granted";
            /** @description Web only: session asks for next_seal with an identified answer, which the page keeps for the life of its tab and sends back as seal. device also asks for next_mark, which the page keeps in its storage and sends back as mark; browsers it does not apply to are answered as with session. Omitted, neither is issued and the page keeps nothing */
            continuity?: string;
            /** @description Web only, with continuity device: the next_mark this browser last received. Bound to the project and the page origin. One that does not verify is ignored */
            mark?: string;
            /** @description Empty for a report. ticket asks for a web freshness ticket instead: a public key on the web only, with a body of v, op and sdk, answered 200 with ticket and expires_at, never charged */
            op?: string;
            /** @description Which SDK collected these signals */
            sdk?: components["schemas"]["SDKInfo"];
            /** @description Web only, with continuity session: the next_seal of the previous answer in this tab. One that does not verify is ignored */
            seal?: string;
            /** @description The platform-specific signals the SDK collected */
            signals?: {
                [key: string]: unknown;
            };
            /** @description An opaque value echoed back on the event and kept in long-lived rollups; never a personal identifier. A value holding a control character (U+0000 to U+001F, U+007F) is refused with invalid_request */
            tag?: string;
            /** @description Web only: the freshness ticket from a ticket request or the previous answer's next_ticket. A native report carrying one is refused with invalid_request */
            ticket?: string;
            /** @description Web only: the proof of work for a ticket whose answer carried pow_bits */
            ticket_pow?: string;
            /**
             * Format: int64
             * @description Web only, with continuity device: one whole number the SDK measures while the page is open. Used for this answer and not stored with the event. One that cannot be used is ignored
             */
            touch?: number | null;
            /** @description Web only, with continuity device: at most 8 triples of numbers the SDK measures. Used for this answer and not stored with the event. Malformed readings are ignored */
            uptime?: number[][];
            /**
             * Format: int64
             * @description Wire envelope version. Must equal 3.
             */
            v?: number;
        };
        IssuedProxyCredentialOut: {
            credential: components["schemas"]["ProxyCredentialOut"];
            /** @description Returned once and never stored in plaintext */
            secret: string;
        };
        IssuedSDKKeyOut: {
            key: components["schemas"]["SDKKeyOut"];
            secret: string;
        };
        ManagementCallerOut: {
            key_id: string;
            name: string;
            /** @description The organization every management route acts on */
            organization_id: string;
            /** @description admin or developer */
            role: string;
        };
        PrivateAccessTokenIssuerIn: {
            /** @description Instead of token_key: the issuer's HTTPS directory, read for its current type 2 keys */
            directory_url?: string;
            /** @description The issuer's server name, host and optional port. Defaults to the directory URL's host */
            issuer_name?: string;
            /** @description The issuer's token type 2 key, base64url: a DER SubjectPublicKeyInfo of a 2048-bit RSASSA-PSS key with SHA-384 */
            token_key?: string;
        };
        PrivateAccessTokenIssuerOut: {
            directory_url?: string;
            issuer_name: string;
            /** @description base64url, padded */
            token_key?: string;
        };
        ProjectArchivedOut: {
            archived: boolean;
            id: string;
        };
        ProjectOut: {
            /** Format: date-time */
            created_at: string;
            id: string;
            name: string;
            organization_id: string;
            status: string;
        };
        ProjectPurgeOut: {
            /**
             * Format: date-time
             * @description When the last archived copy of the project's data, written before per-project archiving, expires; absent if the project never sent traffic
             */
            archive_copies_expire_by?: string | null;
            /** Format: date-time */
            completed_at?: string | null;
            id: string;
            /**
             * Format: date-time
             * @description When a pending pass runs next
             */
            next_attempt_at: string;
            /** @description first, ten minutes after the request, or sweep, a day after the first finished */
            pass: string;
            project_id: string;
            /** @description pending, then done */
            status: string;
        };
        ProjectPurgesOut: {
            purges: components["schemas"]["ProjectPurgeOut"][];
        };
        ProjectsOut: {
            projects: components["schemas"]["ProjectOut"][];
        };
        ProxyCredentialOut: {
            /** Format: date-time */
            created_at: string;
            /**
             * @description New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            environment: "production" | "staging" | "development";
            /** Format: date-time */
            expires_at?: string | null;
            id: string;
            /** @description cloudflare_worker, server_sdk or custom */
            kind: string;
            last4: string;
            /** @description The page origin last seen through the proxy */
            last_origin?: string;
            /** Format: date-time */
            last_used_at?: string | null;
            /** @description What the proxy last reported itself as, such as cloudflare-worker/0.2.0 */
            last_version?: string;
            name: string;
            /** @description Where the browser SDK posts on your site */
            path?: string;
            prefix: string;
            /**
             * Format: int64
             * @description Requests forwarded over the last 30 days
             */
            requests_30d: number;
            /** Format: date-time */
            revoked_at?: string | null;
            status: string;
        };
        ProxyCredentialsOut: {
            credentials: components["schemas"]["ProxyCredentialOut"][];
        };
        Refusal: {
            /** @description The key's project. Null when the request named no key that exists */
            project_id: string | null;
            /**
             * @description Why the request was refused. New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            reason: "rate_limited" | "no_credit" | "app_not_allowed" | "secret_key_in_app" | "origin_not_allowed" | "app_not_configured" | "organization_suspended" | "billing_blocked" | "expired_key" | "revoked_key";
            /** @description Identifies the refused request */
            request_id: string;
            /**
             * Format: int64
             * @description When a rate refusal can be retried. Null for any other reason
             */
            retry_after_seconds: number | null;
            /** @description Which limit refused the request. Null when none applies */
            scope: string | null;
            /** @description The SDK key the request was sent with */
            sdk_key_id: string;
            /**
             * Format: int64
             * @description The HTTP status the request was answered with
             */
            status: number;
            /**
             * Format: int64
             * @description How many refusals of the same reason were folded into this one since the last one sent
             */
            suppressed: number;
        };
        RiskWeightsOut: {
            /** Format: int64 */
            max_weight: number;
            organization_id: string;
            platforms: components["schemas"]["RiskWeightsPlatformOut"][];
            /** @description organization or key */
            scope: string;
            sdk_key_id?: string;
        };
        RiskWeightsPlatformOut: {
            defaults: {
                [key: string]: number;
            };
            /**
             * @description New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            platform: "web" | "android" | "ios";
            /** @description method or confidence */
            residential_proxy_weights_mode: string;
            /** Format: int64 */
            revision?: number;
            /** @description key, organization or default */
            scope: string;
            /** @description New values can be added within API v1, so accept values not listed here. */
            signals: ("incognito" | "private_recurrence" | "tampering" | "antidetect_browser" | "automation" | "fetch_metadata_missing" | "web_ticket_missing" | "web_ticket_invalid" | "bad_bot" | "ai_spoofed" | "device_farm" | "high_activity" | "virtual_machine" | "fingerprint_suppressed" | "identity_obfuscated" | "embedded_web_view" | "privacy_settings" | "remote_control" | "developer_tools" | "geo_mismatch" | "device_inconsistent" | "report_incomplete" | "vpn_public" | "vpn_os_mismatch" | "vpn_relay" | "vpn_low_confidence" | "vpn_medium_confidence" | "vpn_high_confidence" | "tor" | "proxy" | "residential_proxy" | "residential_proxy_low_confidence" | "residential_proxy_medium_confidence" | "residential_proxy_high_confidence" | "ip_blocklist_email_spam" | "ip_blocklist_attack_source" | "ip_abuser" | "datacenter_ip" | "bogon_ip" | "anycast_ip" | "emulator" | "root_apps" | "bootloader_unlocked" | "app_cloner" | "play_device_integrity_failed" | "play_app_unrecognized" | "device_activity_high" | "device_activity_very_high" | "instrumentation" | "mitm_attack" | "active_call" | "attestation_failed" | "attestation_missing" | "attestation_downgrade" | "probe_errors" | "custom_root_ca" | "secondary_user_profile" | "private_profile" | "vpn_mobile" | "jailbreak" | "simulator" | "repeated_reinstall")[];
            /** @description Whether this scope has its own saved configuration */
            stored: boolean;
            /** Format: int64 */
            suspect_threshold: number;
            /** Format: date-time */
            updated_at?: string;
            updated_by_user_id?: string;
            /** @description method or confidence */
            vpn_weights_mode: string;
            weights: {
                [key: string]: number;
            };
        };
        SDKEventConsumeOut: {
            /**
             * Format: date-time
             * @description When it was consumed, RFC 3339
             */
            consumed_at: string;
            /** @description Always true: a later consume is answered 409 event_already_consumed */
            first: boolean;
            /** @description The event consumed */
            request_id: string;
        };
        SDKInfo: {
            /** @description The SDK that collected these signals. Bound to how the request authenticated; a contradiction is normalised, not trusted */
            platform: string;
            /** @description The SDK's version, such as 0.1.0 */
            version: string;
        };
        SDKKeyOut: {
            allowed_android_packages: string[];
            allowed_android_signers: string[];
            allowed_apple_app_ids: string[];
            allowed_origins: string[];
            /** Format: date-time */
            created_at: string;
            created_by?: string;
            /**
             * @description New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            environment: "production" | "staging" | "development";
            /** Format: date-time */
            expires_at?: string | null;
            /** @description Whether suspect_score and suspect_level are withheld from a browser, an app, a proxy and a hosted domain */
            hide_client_score: boolean;
            id: string;
            /** @description public or secret */
            kind: string;
            /** @description The tail of the credential, used when masking secret keys */
            last4: string;
            /**
             * Format: date-time
             * @description Written best-effort and batched
             */
            last_used_at?: string | null;
            name: string;
            /** @description The human-readable stem, such as fly_pk_production */
            prefix: string;
            /** @description Prototype: the project's token issuer, on the answer to an origins update */
            private_access_token_issuer?: components["schemas"]["PrivateAccessTokenIssuerOut"] | null;
            /** @description Prototype: whether a capable Safari is asked for a Private Access Token when the page requests a web ticket */
            private_access_tokens: boolean;
            project_id: string;
            /** @description Whether native reports without verified hardware attestation are refused */
            require_attestation: boolean;
            /** Format: date-time */
            revoked_at?: string | null;
            revoked_by?: string;
            /** @description active or revoked */
            status: string;
            /** @description Full publishable key for kind=public; always omitted for secret keys */
            value?: string;
            /**
             * Format: int64
             * @description Proof of work, in leading zero bits, the key's web freshness tickets ask for; 0 is none
             */
            web_ticket_pow_bits: number;
        };
        SDKKeysOut: {
            keys: components["schemas"]["SDKKeyOut"][];
        };
        SignalCatalogueOut: {
            /** Format: int64 */
            default_threshold: number;
            groups: components["schemas"]["SignalGroupOut"][];
            /** Format: int64 */
            max_weight: number;
            /** @description New values can be added within API v1, so accept values not listed here. */
            platforms: ("web" | "android" | "ios")[];
        };
        SignalGroupOut: {
            category: string;
            description: string;
            /** @description New values can be added within API v1, so accept values not listed here. */
            inactive_on?: ("web" | "android" | "ios")[];
            /**
             * @description New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            key: "tor" | "ios_simulator" | "mitm_attack" | "instrumentation_detected" | "virtual_machine" | "remote_control" | "datacenter_proxy" | "ip_blocklist" | "rooted_device" | "bootloader_unlocked" | "jailbroken_device" | "android_emulator" | "cloned_app" | "browser_tampering" | "fingerprint_suppressed" | "identity_obfuscated" | "developer_tools" | "device_farm" | "bot" | "ip_reputation" | "residential_proxy" | "privacy_settings" | "embedded_web_view" | "high_activity" | "location_spoofing" | "vpn" | "incognito_mode" | "active_call" | "attestation_missing" | "attestation_failed" | "device_inconsistent" | "report_incomplete" | "custom_root_ca" | "secondary_user_profile" | "private_profile" | "network_anomaly";
            label: string;
            /** @description New values can be added within API v1, so accept values not listed here. */
            platforms: ("web" | "android" | "ios")[];
            signals: components["schemas"]["SignalMemberOut"][];
            weights: {
                [key: string]: number;
            };
        };
        SignalMemberOut: {
            /** @description New values can be added within API v1, so accept values not listed here. */
            inactive_on?: ("web" | "android" | "ios")[];
            /**
             * @description New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            signal: "incognito" | "private_recurrence" | "tampering" | "antidetect_browser" | "automation" | "fetch_metadata_missing" | "web_ticket_missing" | "web_ticket_invalid" | "bad_bot" | "ai_spoofed" | "device_farm" | "high_activity" | "virtual_machine" | "fingerprint_suppressed" | "identity_obfuscated" | "embedded_web_view" | "privacy_settings" | "remote_control" | "developer_tools" | "geo_mismatch" | "device_inconsistent" | "report_incomplete" | "vpn_public" | "vpn_os_mismatch" | "vpn_relay" | "vpn_low_confidence" | "vpn_medium_confidence" | "vpn_high_confidence" | "tor" | "proxy" | "residential_proxy" | "residential_proxy_low_confidence" | "residential_proxy_medium_confidence" | "residential_proxy_high_confidence" | "ip_blocklist_email_spam" | "ip_blocklist_attack_source" | "ip_abuser" | "datacenter_ip" | "bogon_ip" | "anycast_ip" | "emulator" | "root_apps" | "bootloader_unlocked" | "app_cloner" | "play_device_integrity_failed" | "play_app_unrecognized" | "device_activity_high" | "device_activity_very_high" | "instrumentation" | "mitm_attack" | "active_call" | "attestation_failed" | "attestation_missing" | "attestation_downgrade" | "probe_errors" | "custom_root_ca" | "secondary_user_profile" | "private_profile" | "vpn_mobile" | "jailbreak" | "simulator" | "repeated_reinstall";
            weights: {
                [key: string]: number;
            };
        };
        UsageDayOut: {
            /**
             * Format: int64
             * @description How much of it was on a production key
             */
            billable: number;
            /** Format: int64 */
            billed_micros: number;
            /**
             * Format: int64
             * @description Everything that arrived, including what was refused
             */
            checks: number;
            /** Format: date-time */
            date: string;
            /**
             * Format: int64
             * @description Rate-limited or out of credit
             */
            rejected: number;
            settled: boolean;
            /**
             * Format: int64
             * @description Counted and never billed
             */
            test: number;
        };
        UsageKeyOut: {
            /** Format: int64 */
            billable: number;
            /** Format: int64 */
            billed_micros: number;
            /** Format: int64 */
            checks: number;
            /**
             * @description New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            environment: "production" | "staging" | "development";
            id: string;
            /** @description public or secret */
            kind?: string;
            last4?: string;
            /**
             * Format: date-time
             * @description Written best-effort and batched
             */
            last_used_at?: string | null;
            name?: string;
            prefix?: string;
            /** Format: int64 */
            rejected: number;
            status?: string;
        };
        UsageOut: {
            days: components["schemas"]["UsageDayOut"][];
            /** Format: date-time */
            from: string;
            keys: components["schemas"]["UsageKeyOut"][];
            /** Format: int64 */
            pending_checks: number;
            /** Format: int64 */
            pending_days: number;
            /** Format: int64 */
            pending_micros: number;
            /** Format: int64 */
            rate_per_check_micros: number;
            /** Format: int64 */
            rate_per_lookup_micros: number;
            /** Format: date-time */
            settled_through?: string | null;
            /** Format: date-time */
            to: string;
        };
        VisitorErasureOut: {
            /**
             * Format: date-time
             * @description When everything else was removed
             */
            completed_at?: string | null;
            id: string;
            /**
             * Format: date-time
             * @description When it was asked for, and when the identity itself was removed
             */
            requested_at: string;
            /** @description pending while the stored identifications and archived submissions are being removed, then done */
            status: string;
            visitor_id: string;
        };
        VisitorErasuresOut: {
            erasures: components["schemas"]["VisitorErasureOut"][];
        };
        WebSealOut: {
            /**
             * Format: date-time
             * @description When the seal stops being accepted, RFC 3339 UTC
             */
            expires_at: string;
            /** @description Unpadded base64url seal, sent as seal on the next report from this tab */
            seal: string;
        };
        WebTicketOut: {
            /**
             * Format: date-time
             * @description When the ticket stops being accepted, RFC 3339 UTC
             */
            expires_at: string;
            /**
             * Format: int64
             * @description Present when the key asks for proof of work: the leading zero bits ticket_pow must produce
             */
            pow_bits?: number;
            /** @description Unpadded base64url ticket, sent as ticket on the next report */
            ticket: string;
        };
        WebhookDeliveriesOut: {
            deliveries: components["schemas"]["WebhookDeliveryOut"][];
            next_cursor?: string | null;
        };
        WebhookDeliveryOut: {
            /** Format: int64 */
            attempt: number;
            /** Format: int64 */
            duration_ms: number;
            endpoint_id: string;
            endpoint_url: string;
            /**
             * @description New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            environment: "live" | "test";
            error?: string | null;
            /**
             * @description New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            event: "identification.completed" | "identification.refused" | "visitor.suspect" | "billing.status_changed" | "usage.daily_settled" | "webhook.test";
            event_id: string;
            id: string;
            /** Format: date-time */
            occurred_at: string;
            /** Format: int64 */
            response_code?: number | null;
            status: string;
        };
        WebhookEndpointOut: {
            /** Format: date-time */
            created_at: string;
            created_by?: string | null;
            /** Format: int64 */
            delivered_24h: number;
            description: string;
            /**
             * @description New values can be added within API v1, so accept values not listed here.
             * @enum {string}
             */
            environment: "live" | "test";
            /** @description New values can be added within API v1, so accept values not listed here. */
            events: ("identification.completed" | "identification.refused" | "visitor.suspect" | "billing.status_changed" | "usage.daily_settled")[];
            /** Format: int64 */
            failed_24h: number;
            id: string;
            /** Format: date-time */
            last_delivery_at?: string | null;
            /** Format: date-time */
            previous_secret_expires_at?: string | null;
            secret_last4: string;
            status: string;
            url: string;
        };
        WebhookEventOut: {
            /**
             * Format: date-time
             * @description When the event happened, RFC 3339 in UTC
             */
            created_at: string;
            /** @description The event object, as the event read answers it */
            data: components["schemas"]["EventObject"];
            /** @description live or test */
            environment: string;
            /** @description Identifies this webhook event; the same on every retry of it */
            id: string;
            /** @description The organization the event belongs to */
            organization_id: string;
            /** @description identification.completed or visitor.suspect */
            type: string;
            /**
             * Format: int64
             * @description The envelope version, 1
             */
            version: number;
        };
        WebhookRefusedOut: {
            /**
             * Format: date-time
             * @description When the request was refused, RFC 3339 in UTC
             */
            created_at: string;
            /** @description Which request was refused, and why */
            data: components["schemas"]["Refusal"];
            /** @description live or test */
            environment: string;
            /** @description Identifies this webhook event; the same on every retry of it */
            id: string;
            /** @description The organization the event belongs to */
            organization_id: string;
            /** @description identification.refused */
            type: string;
            /**
             * Format: int64
             * @description The envelope version, 1
             */
            version: number;
        };
        WebhookTestOut: {
            event_id: string;
        };
        WebhooksOut: {
            endpoints: components["schemas"]["WebhookEndpointOut"][];
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    reportRequestsYourServerServed: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgentSightingsIn"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AgentSightingsOut"];
                };
            };
            /** @description No usable secret SDK key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description `invalid_request`: no items or more than 200, a header over 4096 bytes, an address that is not one IP literal, or a count over 1000000 */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description `rate_limited`: over the key's, the address's or the organization's rate, or the organization's daily allowance (`Fingerly-RateLimit-Scope: daily`); retry after Retry-After */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    requestAttestationChallenge: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AttestationChallengeOut"];
                };
            };
            /** @description No usable x-api-key header was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The organization this key belongs to is not accepting traffic */
            402: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The organization is suspended */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Challenges are being requested faster than the key's, the address's or the organization's rate limit allows; retry after Retry-After */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description A challenge could not be issued just now */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    listEvents: {
        parameters: {
            query?: {
                /** @description Start, inclusive (RFC 3339); defaults to 24 hours ago */
                from?: string;
                /** @description End, exclusive (RFC 3339); defaults to now */
                to?: string;
                /** @description One-based page */
                page?: number;
                /** @description Rows per page, capped at 200 */
                limit?: number;
                /** @description Exact visitor id */
                visitor?: string;
                /** @description low, medium or high */
                level?: "low" | "medium" | "high";
                /** @description human, ai_bot, automation or search_crawler */
                kind?: "human" | "ai_bot" | "automation" | "search_crawler";
                /** @description An AI agent's identifier, such as chatgpt-agent or gptbot */
                ai_agent?: "gptbot" | "oai-searchbot" | "chatgpt-user" | "chatgpt-agent" | "claude-agent" | "claude-user" | "claude-searchbot" | "claudebot" | "claude-web" | "anthropic-ai" | "google-agent" | "google-notebooklm" | "gemini-deep-research" | "google-cloudvertexbot" | "perplexity-user" | "perplexitybot" | "meta-externalfetcher" | "meta-externalagent" | "meta-webindexer" | "amzn-user" | "amzn-searchbot" | "amazonbot" | "mistralai-user" | "duckassistbot" | "bytespider" | "ccbot" | "youbot" | "diffbot" | "cohere-ai" | "timpibot" | "omgili" | "imagesiftbot" | "ai2bot" | "browserbase" | "anchor-browser";
                /** @description An AI agent's provider identifier, such as openai or anthropic */
                ai_provider?: "openai" | "anthropic" | "google" | "perplexity" | "meta" | "amazon" | "mistral-ai" | "duckduckgo" | "bytedance" | "common-crawl" | "you-com" | "diffbot" | "cohere" | "timpi" | "webz-io" | "imagesift" | "allen-institute-for-ai" | "browserbase" | "anchor-browser";
                /** @description training, search, user_fetch or agent */
                ai_purpose?: "training" | "search" | "user_fetch" | "agent";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EventListOut"];
                };
            };
            /** @description No usable secret SDK key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    getEvent: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                request_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EventReadOut"];
                };
            };
            /** @description No usable secret SDK key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description `event_not_found`: no event with that request ID in this key's environment, or it is older than 30 days. `event_pending`: the identification was accepted and is still being recorded; retry after the `Retry-After` seconds */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    markEventConsumedOnce: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                request_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SDKEventConsumeOut"];
                };
            };
            /** @description No usable secret SDK key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description `event_not_found`: no event with that request ID in this key's environment, or it is older than 30 days. `event_pending`: the identification is still being recorded; retry after the `Retry-After` seconds */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description `event_already_consumed`: consumed before; `details[0]` is `{"field": "consumed_at", "issue": "<RFC 3339>"}` */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description `events_unavailable`: retry after the `Retry-After` seconds */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    setDeviceDevicecheckBits: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                request_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description The value to set for the first bit. Leave out to keep it */
                    bit0?: boolean | null;
                    /** @description The value to set for the second bit. Leave out to keep it */
                    bit1?: boolean | null;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceCheckWriteOut"];
                };
            };
            /** @description No usable secret SDK key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description `device_check_not_held`: no write token is held for that event */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description `device_check_spent`: already used, or a retry that is not the first request; `device_check_busy` or `credential_unavailable` */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description `bits_required` or `apple_rejected` */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description `device_check_unavailable`: retry within the hour */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    readDeviceDevicecheckBits: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                request_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeviceCheckQueryOut"];
                };
            };
            /** @description No usable secret SDK key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description `device_check_not_held`: no read token is held for that event */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description `device_check_spent`: already used, or a retry that is not the first request; `device_check_busy` or `credential_unavailable` */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description `apple_rejected`: Apple rejected the token; `apple_status` says how */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description `device_check_unavailable`: retry within the hour */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    identifyVisitor: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["IdentifyIn"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IdentifyOut"] | components["schemas"]["IdentifyBackendOut"];
                };
            };
            /** @description The Idempotency-Key or another header, or the body, could not be read */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No usable x-api-key header was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The organization this key belongs to is not accepting traffic */
            402: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The organization is suspended, or the key requires a verified attestation and the report has none */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The Idempotency-Key was reused with a different payload, or the original request is still in progress */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The body is over 1 MiB */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The SDK key or the organization is over its rate limit; retry after Retry-After. A secret key called from a backend is also told which limit in Fingerly-RateLimit-Scope */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The identification could not be answered just now */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    submitFromClientSdk: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["IngestIn"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IdentifyOut"];
                };
            };
            /** @description The Idempotency-Key or another header, or the body, could not be read */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No usable x-api-key header was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The organization this key belongs to is not accepting traffic */
            402: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The organization is suspended, or the key requires a verified attestation and the report has none */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The Idempotency-Key was reused with a different payload, or the original request is still in progress */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The body is over 1 MiB */
            413: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The SDK key or the organization is over its rate limit; retry after Retry-After. A secret key called from a backend is also told which limit in Fingerly-RateLimit-Scope */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The submission could not be answered just now */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    describeManagementKey: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ManagementCallerOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    listHostedDomains: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HostedDomainsOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may manage hosted domains */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    addHostedDomain: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description A subdomain of your site, such as k7.shop.example, that you will CNAME to target */
                    hostname?: string;
                    /** @description Where the browser SDK posts on it. Omit it for a random one */
                    path?: string;
                };
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HostedDomainOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may manage hosted domains */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The hostname is taken, or hosted domains are not available */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The hostname or path is not usable */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    removeHostedDomain: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
                hosted_domain_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may manage hosted domains */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    checkHostedDomainNow: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
                hosted_domain_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HostedDomainOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may manage hosted domains */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    listProjects: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProjectsOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    createProject: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    name?: string;
                };
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProjectOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may create a project */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The name is taken, or the organization is at its project limit */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    archiveProject: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
                project_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProjectArchivedOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may archive a project */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    listProjectAppleAndGoogleCredentials: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The organization the project belongs to */
                organization_id: string;
                /** @description The project the credentials are for */
                project_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AttestationCredentialsOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    uploadOrReplaceProjectAppleKey: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The organization the project belongs to */
                organization_id: string;
                /** @description The project the credential is for */
                project_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description Ask iOS apps for a DeviceCheck token and hold it for this project's backend for one hour. Defaults to false */
                    device_check_enabled?: boolean;
                    /** @description The 10-character ID of the key, as App Store Connect shows it */
                    key_id?: string;
                    /** @description The PEM contents of the .p8 file. The key must have DeviceCheck enabled. Never returned */
                    private_key?: string;
                    /** @description The 10-character Apple Team ID that owns the apps */
                    team_id?: string;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AttestationCredentialOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The key or an identifier is not valid */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Credentials cannot be stored on this deployment */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    deleteProjectAppleKey: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The organization the project belongs to */
                organization_id: string;
                /** @description The project the credentials are for */
                project_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The project has no Apple credential */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    uploadOrReplaceProjectGoogleServiceAccount: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The organization the project belongs to */
                organization_id: string;
                /** @description The project the credential is for */
                project_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /**
                     * Format: int64
                     * @description The number of the Google Cloud project linked to the app in Play Console
                     */
                    cloud_project_number?: number;
                    /**
                     * Format: int64
                     * @description Play Integrity decodes Fingerly may spend per UTC day. Defaults to 4000, leaving the rest of Google's 10000 to your own use
                     */
                    daily_budget?: number | null;
                    /** @description The JSON key file of a service account in that project. Never returned */
                    service_account?: string;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AttestationCredentialOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The service account or a field is not valid */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Credentials cannot be stored on this deployment */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    deleteProjectGoogleServiceAccount: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The organization the project belongs to */
                organization_id: string;
                /** @description The project the credentials are for */
                project_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The project has no Google Play credential */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    eraseVisitorOfOneAppInstall: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The organization */
                organization_id: string;
                /** @description The project the app belongs to */
                project_id: string;
                /** @description ios or android */
                platform: "ios" | "android";
                /** @description The install identifier the Fingerly SDK stored in the app */
                install_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Accepted */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VisitorErasuresOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may erase a visitor */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such project, or no visitor holds that install */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The platform is not ios or android */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    listProjectPurgePasses: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The organization */
                organization_id: string;
                /** @description The project */
                project_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProjectPurgesOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may purge a project */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    deleteAllOfProjectData: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The organization */
                organization_id: string;
                /** @description The project */
                project_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Accepted */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProjectPurgeOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may purge a project */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    readOneProjectMeteredTrafficPerDayAndPerKey: {
        parameters: {
            query?: {
                /** @description The project to report on */
                project_id?: string;
                /** @description First day, YYYY-MM-DD. Defaults to 29 days ago, which with today makes 30 days. It does not follow to */
                from?: string;
                /** @description Last day, exclusive, YYYY-MM-DD. Defaults to tomorrow */
                to?: string;
                /** @description all, live or test */
                scope?: string;
            };
            header?: never;
            path: {
                /** @description The organization to report on */
                organization_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UsageOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may read usage */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such project */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description This deployment has no warehouse */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    listProxyKeys: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProxyCredentialsOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may manage proxy keys */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    issueProxyKey: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /**
                     * @description production, staging or development
                     * @enum {string}
                     */
                    environment?: "production" | "staging" | "development";
                    /** @description cloudflare_worker, server_sdk or custom. Defaults to custom */
                    kind?: string;
                    name?: string;
                    /** @description Where the browser SDK posts on your site, such as /k7x2qm4a. Omit it for a random one */
                    path?: string;
                };
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IssuedProxyCredentialOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may manage proxy keys */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    updateProxyKey: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
                proxy_credential_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description cloudflare_worker, server_sdk or custom */
                    kind?: string;
                    name?: string;
                    /** @description Where the browser SDK posts on your site. Omit it for a new random one */
                    path?: string;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProxyCredentialOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may manage proxy keys */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The path is not usable, or the kind is not known */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    revokeProxyKey: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
                proxy_credential_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProxyCredentialOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may manage proxy keys */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    readOrganizationRiskWeights: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The organization whose weights these are */
                organization_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RiskWeightsOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    saveOrganizationRiskWeightsPlatform: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The organization whose weights these are */
                organization_id: string;
                /** @description web, android or ios */
                platform: "web" | "android" | "ios";
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description method or confidence */
                    residential_proxy_weights_mode?: string | null;
                    /**
                     * Format: int64
                     * @description The revision this edit was made against
                     */
                    revision?: number | null;
                    /**
                     * Format: int64
                     * @description The score at which a request is called suspicious
                     */
                    suspect_threshold?: number | null;
                    /** @description method or confidence */
                    vpn_weights_mode?: string | null;
                    /** @description Signal name to weight, 0-10000 */
                    weights?: {
                        [key: string]: number;
                    };
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RiskWeightsPlatformOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may change risk weights */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The weights changed since they were read */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description A weight, a mode or the threshold is not usable */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    restoreDefaultRiskWeightsPlatform: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The organization whose weights these are */
                organization_id: string;
                /** @description web, android or ios */
                platform: "web" | "android" | "ios";
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RiskWeightsPlatformOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may change risk weights */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    listSdkKeys: {
        parameters: {
            query?: {
                /** @description The project whose keys these are. Required with a management key */
                project_id?: string;
            };
            header?: never;
            path: {
                /** @description The organization whose keys these are */
                organization_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SDKKeysOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The key's role cannot manage SDK keys */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    issueSdkKey: {
        parameters: {
            query?: {
                /** @description The project to issue into. Required with a management key */
                project_id?: string;
            };
            header?: never;
            path: {
                /** @description The organization to issue into */
                organization_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description Android package names, such as com.example.app */
                    allowed_android_packages?: string[];
                    /** @description SHA-256 signing certificate digests, 64 hex characters (colon separators accepted). Required alongside allowed_android_packages in production or when require_attestation is true */
                    allowed_android_signers?: string[];
                    /** @description Apple app IDs: Team ID, a dot, then the bundle identifier */
                    allowed_apple_app_ids?: string[];
                    /** @description Scheme and host, no path. A public key names at least one origin, Android package or Apple app ID */
                    allowed_origins?: string[];
                    /**
                     * @description production, staging or development
                     * @enum {string}
                     */
                    environment?: "production" | "staging" | "development";
                    /** Format: date-time */
                    expires_at?: string | null;
                    /** @description Withhold suspect_score and suspect_level from a browser, an app, a proxy and a hosted domain. Defaults to true for a public key and false for a secret key */
                    hide_client_score?: boolean | null;
                    /** @description public or secret */
                    kind?: string;
                    /** @description What the key is called. The only part a person can recognise once the secret is masked */
                    name?: string;
                    /** @description Refuse native reports whose hardware attestation did not verify */
                    require_attestation?: boolean | null;
                };
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IssuedSDKKeyOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The project already has an active key of this kind and environment */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The key could not be issued as described */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    replaceNativeAppsPublicKeyMayBeUsedFrom: {
        parameters: {
            query?: {
                /** @description The project the key belongs to. Required with a management key */
                project_id?: string;
            };
            header?: never;
            path: {
                /** @description The organization the key belongs to */
                organization_id: string;
                /** @description The key to scope */
                sdk_key_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description Android package names, such as com.example.app. Empty means not configured */
                    allowed_android_packages?: string[];
                    /** @description SHA-256 signing certificate digests, 64 hex characters (colon separators accepted). Required alongside allowed_android_packages in production or when require_attestation is true */
                    allowed_android_signers?: string[];
                    /** @description Apple app IDs: Team ID, a dot, then the bundle identifier. Empty means not configured */
                    allowed_apple_app_ids?: string[];
                    /** @description Refuse native reports whose hardware attestation did not verify. Leave out to keep the current setting */
                    require_attestation?: boolean | null;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SDKKeyOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The key is revoked */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An entry is not valid, or the key is secret */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    setWhatKeyPublicCallersAreTold: {
        parameters: {
            query?: {
                /** @description The project the key belongs to. Required with a management key */
                project_id?: string;
            };
            header?: never;
            path: {
                /** @description The organization the key belongs to */
                organization_id: string;
                /** @description The key to change */
                sdk_key_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description True to withhold risk from a browser, an app, a proxy and a hosted domain. The event is still scored and stored, and a secret key called directly still sees everything */
                    hide_score?: boolean | null;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SDKKeyOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The key is revoked */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description hide_score is missing */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    replacePublicKeyAllowedOrigins: {
        parameters: {
            query?: {
                /** @description The project the key belongs to. Required with a management key */
                project_id?: string;
            };
            header?: never;
            path: {
                /** @description The organization the key belongs to */
                organization_id: string;
                /** @description The key to re-scope */
                sdk_key_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description Scheme and host, no path. Empty refuses everything */
                    allowed_origins?: string[];
                    /** @description Prototype: the token issuer of the key's whole project. Leave out to keep it; send an empty object to clear it */
                    private_access_token_issuer?: components["schemas"]["PrivateAccessTokenIssuerIn"] | null;
                    /** @description Prototype: ask Safari on iOS 16+ and macOS 13+ for a Private Access Token when the page requests a web ticket. Needs a public key in a project that names a token issuer. Leave out to keep the current setting */
                    private_access_tokens?: boolean | null;
                    /**
                     * Format: int64
                     * @description Proof of work the key's web freshness tickets ask for, 0 (off) to 22 leading zero bits. Leave out to keep the current setting
                     */
                    web_ticket_pow_bits?: number | null;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SDKKeyOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The key is revoked */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An origin is not valid, or the key is secret */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    revokeSdkKey: {
        parameters: {
            query?: {
                /** @description The project the key belongs to. Required with a management key */
                project_id?: string;
            };
            header?: never;
            path: {
                /** @description The organization the key belongs to */
                organization_id: string;
                /** @description The key to act on */
                sdk_key_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SDKKeyOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The key is already revoked */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    readSdkKeyRiskWeights: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The organization the key belongs to */
                organization_id: string;
                /** @description The key whose weights these are */
                sdk_key_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RiskWeightsOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    saveSdkKeyRiskWeightsPlatform: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The organization the key belongs to */
                organization_id: string;
                /** @description The key whose weights these are */
                sdk_key_id: string;
                /** @description web, android or ios */
                platform: "web" | "android" | "ios";
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @description method or confidence */
                    residential_proxy_weights_mode?: string | null;
                    /**
                     * Format: int64
                     * @description The revision this edit was made against
                     */
                    revision?: number | null;
                    /**
                     * Format: int64
                     * @description The score at which a request is called suspicious
                     */
                    suspect_threshold?: number | null;
                    /** @description method or confidence */
                    vpn_weights_mode?: string | null;
                    /** @description Signal name to weight, 0-10000 */
                    weights?: {
                        [key: string]: number;
                    };
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RiskWeightsPlatformOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may change risk weights */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The weights changed since they were read */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description A weight, a mode or the threshold is not usable */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    removeSdkKeyRiskWeightsPlatform: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The organization the key belongs to */
                organization_id: string;
                /** @description The key whose override is being removed */
                sdk_key_id: string;
                /** @description web, android or ios */
                platform: "web" | "android" | "ios";
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RiskWeightsPlatformOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may change risk weights */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    readMeteredTrafficPerDayAndPerKey: {
        parameters: {
            query?: {
                /** @description The project to report on */
                project_id?: string;
                /** @description First day, YYYY-MM-DD. Defaults to 29 days ago, which with today makes 30 days. It does not follow to */
                from?: string;
                /** @description Last day, exclusive, YYYY-MM-DD. Defaults to tomorrow */
                to?: string;
                /** @description all, live or test */
                scope?: string;
            };
            header?: never;
            path: {
                /** @description The organization to report on */
                organization_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UsageOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may read usage */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description This deployment has no warehouse */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    listVisitorErasures: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The organization */
                organization_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VisitorErasuresOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may erase a visitor */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    eraseVisitor: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The organization the visitor belongs to */
                organization_id: string;
                /** @description The visitor to erase, as identifications report it */
                visitor_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Accepted */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VisitorErasureOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Only an admin key may erase a visitor */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description Not a visitor identifier */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    listWebhookDeliveryAttempts: {
        parameters: {
            query?: {
                environment?: "all" | "live" | "test";
                limit?: number;
                cursor?: string;
            };
            header?: never;
            path: {
                organization_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookDeliveriesOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    listWebhookEndpoints: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhooksOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    createWebhookEndpoint: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    description?: string;
                    /** @enum {string} */
                    environment?: "live" | "test";
                    events?: ("identification.completed" | "identification.refused" | "visitor.suspect" | "billing.status_changed" | "usage.daily_settled")[];
                    url?: string;
                };
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreatedWebhookOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    deleteWebhookEndpoint: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
                webhook_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    updateWebhookEndpoint: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
                webhook_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    description?: string | null;
                    /** @enum {string|null} */
                    environment?: "live" | "test" | null;
                    events?: ("identification.completed" | "identification.refused" | "visitor.suspect" | "billing.status_changed" | "usage.daily_settled")[] | null;
                    paused?: boolean | null;
                    url?: string | null;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookEndpointOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    redeliverEventWebhookEndpoint: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
                webhook_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    event_id?: string;
                };
            };
        };
        responses: {
            /** @description Accepted */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    rotateWebhookEndpointSigningSecret: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
                webhook_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: int64 */
                    previous_secret_valid_hours?: number | null;
                };
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreatedWebhookOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    sendTestEventWebhookEndpoint: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                organization_id: string;
                webhook_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Accepted */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookTestOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The request could not be validated. */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
    listSignals: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SignalCatalogueOut"];
                };
            };
            /** @description No usable management key was presented */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description The management key's role does not allow this, or its organization is suspended or closed */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description No such resource in the key's organization */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
            /** @description An unexpected error occurred. */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorResponse"];
                };
            };
        };
    };
}
