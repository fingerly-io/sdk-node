/**
 * Runtime constants for the closed string values the API sends.
 *
 * Each one is an `as const` object with a same-named type, so
 * `event.risk?.level === SuspectLevel.High` and
 * `event.risk?.level === "high"` both type-check. Member names are the
 * value in PascalCase, word by word: `fingerprint_suppressed` is
 * `Signal.FingerprintSuppressed`, `vpn_os_mismatch` is `Signal.VpnOsMismatch`.
 * A `-` breaks words the same way: `chatgpt-agent` is `AIAgentId.ChatgptAgent`.
 *
 * The fields that carry these values are typed with the open form
 * (`SuspectLevel | (string & {})`), so a value a newer server adds still
 * type-checks and reaches your code instead of failing to compile.
 */

/**
 * Every signal group and raw signal identifier the API reports.
 *
 * The keys of an event's `signals` are group names, such as `vpn`; each
 * entry in a group's `fired` carries the raw signal in `signal`, such as
 * `vpn_public`. Both kinds are listed here, in one type, because some names
 * are both a group and a signal, such as `device_farm`.
 */
export const Signal = {
  Tor: "tor",
  DatacenterProxy: "datacenter_proxy",
  Proxy: "proxy",
  DatacenterIp: "datacenter_ip",
  ResidentialProxy: "residential_proxy",
  ResidentialProxyLowConfidence: "residential_proxy_low_confidence",
  ResidentialProxyMediumConfidence: "residential_proxy_medium_confidence",
  ResidentialProxyHighConfidence: "residential_proxy_high_confidence",
  Vpn: "vpn",
  VpnPublic: "vpn_public",
  VpnRelay: "vpn_relay",
  VpnMobile: "vpn_mobile",
  VpnOsMismatch: "vpn_os_mismatch",
  VpnLowConfidence: "vpn_low_confidence",
  VpnMediumConfidence: "vpn_medium_confidence",
  VpnHighConfidence: "vpn_high_confidence",
  IpBlocklist: "ip_blocklist",
  IpBlocklistEmailSpam: "ip_blocklist_email_spam",
  IpBlocklistAttackSource: "ip_blocklist_attack_source",
  IpReputation: "ip_reputation",
  IpAbuser: "ip_abuser",
  NetworkAnomaly: "network_anomaly",
  BogonIp: "bogon_ip",
  AnycastIp: "anycast_ip",
  LocationSpoofing: "location_spoofing",
  GeoMismatch: "geo_mismatch",
  IosSimulator: "ios_simulator",
  Simulator: "simulator",
  AndroidEmulator: "android_emulator",
  Emulator: "emulator",
  VirtualMachine: "virtual_machine",
  JailbrokenDevice: "jailbroken_device",
  Jailbreak: "jailbreak",
  RootedDevice: "rooted_device",
  RootApps: "root_apps",
  BootloaderUnlocked: "bootloader_unlocked",
  PlayDeviceIntegrityFailed: "play_device_integrity_failed",
  ClonedApp: "cloned_app",
  AppCloner: "app_cloner",
  PlayAppUnrecognized: "play_app_unrecognized",
  DeviceFarm: "device_farm",
  RepeatedReinstall: "repeated_reinstall",
  DeviceActivityHigh: "device_activity_high",
  DeviceActivityVeryHigh: "device_activity_very_high",
  MitmAttack: "mitm_attack",
  InstrumentationDetected: "instrumentation_detected",
  Instrumentation: "instrumentation",
  BrowserTampering: "browser_tampering",
  Tampering: "tampering",
  AntidetectBrowser: "antidetect_browser",
  FingerprintSuppressed: "fingerprint_suppressed",
  IdentityObfuscated: "identity_obfuscated",
  DeveloperTools: "developer_tools",
  RemoteControl: "remote_control",
  Bot: "bot",
  Automation: "automation",
  BadBot: "bad_bot",
  AiSpoofed: "ai_spoofed",
  FetchMetadataMissing: "fetch_metadata_missing",
  WebTicketMissing: "web_ticket_missing",
  WebTicketInvalid: "web_ticket_invalid",
  HighActivity: "high_activity",
  IncognitoMode: "incognito_mode",
  Incognito: "incognito",
  PrivateRecurrence: "private_recurrence",
  PrivacySettings: "privacy_settings",
  EmbeddedWebView: "embedded_web_view",
  ActiveCall: "active_call",
  AttestationMissing: "attestation_missing",
  AttestationFailed: "attestation_failed",
  AttestationDowngrade: "attestation_downgrade",
  DeviceInconsistent: "device_inconsistent",
  ReportIncomplete: "report_incomplete",
  ProbeErrors: "probe_errors",
  CustomRootCa: "custom_root_ca",
  SecondaryUserProfile: "secondary_user_profile",
  PrivateProfile: "private_profile",
} as const;
/** One of the signals in {@link Signal}. */
export type Signal = (typeof Signal)[keyof typeof Signal];

/** The band an event's suspect score falls into under your threshold. */
export const SuspectLevel = {
  Low: "low",
  Medium: "medium",
  High: "high",
} as const;
/** One of the levels in {@link SuspectLevel}. */
export type SuspectLevel = (typeof SuspectLevel)[keyof typeof SuspectLevel];

/** How strong the evidence for a fired signal, or a group's strongest, was. */
export const Confidence = {
  Low: "low",
  Medium: "medium",
  High: "high",
} as const;
/** One of the grades in {@link Confidence}. */
export type Confidence = (typeof Confidence)[keyof typeof Confidence];

/**
 * The `result` of one signal group on an event: `Found`, `NotFound`
 * (checked and not found, which does not prove it absent) or `NotChecked`
 * (see the group's `reason`).
 */
export const CheckResult = {
  Found: "found",
  NotFound: "not_found",
  NotChecked: "not_checked",
} as const;
/** One of the results in {@link CheckResult}. */
export type CheckResult = (typeof CheckResult)[keyof typeof CheckResult];

/**
 * Why a group was not checked on an event, the `reason` of a signal group
 * whose result is `CheckResult.NotChecked`: `NoHistory` (the request history the
 * check needs could not be read), `Learning` (the project's learned baseline
 * is not active yet), `NotInReport` (the evidence the check needs is not in
 * this event) or `NotSupported` (Fingerly does not run the check on this
 * platform yet). New reasons may be added, so the field stays open to other
 * strings.
 */
export const CheckReason = {
  NoHistory: "no_history",
  Learning: "learning",
  NotInReport: "not_in_report",
  NotSupported: "not_supported",
} as const;
/** One of the reasons in {@link CheckReason}. */
export type CheckReason = (typeof CheckReason)[keyof typeof CheckReason];

/** Top-level hardware attestation verdict on a native event. */
export const AttestationState = {
  Attested: "attested",
  NotAttested: "not_attested",
  Failed: "failed",
} as const;
/** One of the verdicts in {@link AttestationState}. */
export type AttestationState =
  (typeof AttestationState)[keyof typeof AttestationState];

/**
 * The app's own reason for sending no attestation, in `attest_skipped`.
 * Diagnostic only; it never lowers the score.
 */
export const AttestSkippedReason = {
  /** The challenge offered no attestation: on iOS the SDK key has no Apple app ID for App Attest, on Android the app's transport returned no challenge offer. */
  NotOffered: "not_offered",
  /** The device cannot make an attested key: App Attest is not supported on the iOS device, or Android is older than 7.0 (API 24). */
  Unsupported: "unsupported",
  /** No usable challenge ticket: the challenge request failed, or on Android the ticket it returned was malformed. */
  ChallengeUnavailable: "challenge_unavailable",
  /** The platform key store failed to create, attest or sign with the key, or on Android the stored key record could not be read. */
  KeyError: "key_error",
  /** Attestation did not finish in time: a key store call ran past its budget, or another identification held the attestation step too long. */
  Timeout: "timeout",
  /** The server rejected a new key from this install (on iOS, also when it asked for a replacement), and the SDK is waiting out a backoff before it registers another. */
  Backoff: "backoff",
  /** The report has no usable install ID, or on iOS the stored key record could not be read or saved. */
  InstallUnavailable: "install_unavailable",
} as const;
/** One of the reasons in {@link AttestSkippedReason}. */
export type AttestSkippedReason =
  (typeof AttestSkippedReason)[keyof typeof AttestSkippedReason];

/** The detail behind an {@link AttestationState}. */
export const AttestationStatus = {
  Verified: "verified",
  Indeterminate: "indeterminate",
  Invalid: "invalid",
  Absent: "absent",
  Unconfigured: "unconfigured",
} as const;
/** One of the statuses in {@link AttestationStatus}. */
export type AttestationStatus =
  (typeof AttestationStatus)[keyof typeof AttestationStatus];

/**
 * Why `fingerly.events.verify` refused an event.
 *
 * - `Ok` (`""`): every check passed and `ok` is true.
 * - `NotFound`: no event for the request id (`404 event_not_found`).
 * - `TooOld`: `occurred_at` is more than `maxAgeSeconds` ago, or unreadable.
 * - `TagMismatch`: the event's `tag` is not the `tag` asked for.
 * - `Unidentifiable`: the event's `visitor.identifiable` is false.
 * - `Unscored`: the event's `risk` is null.
 * - `AlreadyConsumed`: an earlier call consumed the event.
 */
export const VerifyReason = {
  Ok: "",
  NotFound: "not_found",
  TooOld: "too_old",
  TagMismatch: "tag_mismatch",
  Unidentifiable: "unidentifiable",
  Unscored: "unscored",
  AlreadyConsumed: "already_consumed",
} as const;
/** One of the reasons in {@link VerifyReason}. */
export type VerifyReason = (typeof VerifyReason)[keyof typeof VerifyReason];

/**
 * The `type` of a webhook delivery. `WebhookTest` is sent only when you ask
 * the dashboard for a test delivery; no endpoint subscribes to it.
 */
export const WebhookEventType = {
  IdentificationCompleted: "identification.completed",
  IdentificationRefused: "identification.refused",
  VisitorSuspect: "visitor.suspect",
  BillingStatusChanged: "billing.status_changed",
  UsageDailySettled: "usage.daily_settled",
  WebhookTest: "webhook.test",
} as const;
/** One of the types in {@link WebhookEventType}. */
export type WebhookEventType =
  (typeof WebhookEventType)[keyof typeof WebhookEventType];

/**
 * An event's `state`: `Enriched` when it was fully processed, `Unavailable`
 * when the network lookup could not run, so it was not scored (see
 * `state_reason`). `Pending` is accepted and not yet recorded; a read answers
 * it with the `event_pending` error rather than an event.
 */
export const EventState = {
  Pending: "pending",
  Enriched: "enriched",
  Unavailable: "unavailable",
} as const;
/** One of the states in {@link EventState}. */
export type EventState = (typeof EventState)[keyof typeof EventState];

/**
 * Why an event is `EventState.Unavailable`: its `state_reason`, a short
 * stable token. `null` when the event is enriched.
 */
export const StateReason = {
  NoIpDatabase: "no-ip-database",
  ClientAddressUnusable: "client-address-unusable",
  IpDatabaseNotLoaded: "ip-database-not-loaded",
  IpDatabaseRecordUnreadable: "ip-database-record-unreadable",
  NoEnricherConfigured: "no-enricher-configured",
  Unknown: "unknown",
} as const;
/** One of the reasons in {@link StateReason}. */
export type StateReason = (typeof StateReason)[keyof typeof StateReason];

/**
 * The platform an event was scored under, its `device.platform`. A React
 * Native, Flutter or Lynx app is scored under the operating system it runs
 * on; `sdk.platform` keeps what the SDK called itself.
 */
export const Platform = {
  Web: "web",
  Android: "android",
  Ios: "ios",
} as const;
/** One of the platforms in {@link Platform}. */
export type Platform = (typeof Platform)[keyof typeof Platform];

/** The environment of the key an event arrived with. */
export const Environment = {
  Production: "production",
  Staging: "staging",
  Development: "development",
} as const;
/** One of the environments in {@link Environment}. */
export type Environment = (typeof Environment)[keyof typeof Environment];

/**
 * An event's `network.anonymity`: what the address is. `None` is an ordinary
 * address.
 */
export const Anonymity = {
  Tor: "tor",
  Relay: "relay",
  Vpn: "vpn",
  Proxy: "proxy",
  Hosting: "hosting",
  None: "none",
} as const;
/** One of the values in {@link Anonymity}. */
export type Anonymity = (typeof Anonymity)[keyof typeof Anonymity];

/** An event's `device.kind`. `Server` is a client with no device at all. */
export const DeviceKind = {
  Desktop: "desktop",
  Mobile: "mobile",
  Tablet: "tablet",
  Server: "server",
} as const;
/** One of the kinds in {@link DeviceKind}. */
export type DeviceKind = (typeof DeviceKind)[keyof typeof DeviceKind];

/**
 * An event's `visitor.kind`, or an agent sightings answer's `visitor_kind`:
 * what sort of client made the request.
 *
 * - `Unknown`: only in an agent sightings answer: a request the server could
 *   not use; ttl 0, never remembered. An event never carries it.
 */
export const VisitorKind = {
  Human: "human",
  AiBot: "ai_bot",
  Automation: "automation",
  SearchCrawler: "search_crawler",
  Unknown: "unknown",
} as const;
/** One of the kinds in {@link VisitorKind}. */
export type VisitorKind = (typeof VisitorKind)[keyof typeof VisitorKind];

/**
 * An AI agent's `id`: which agent it is, such as `chatgpt-agent`.
 *
 * Compare `ai.id` with these, never `ai.name`, which is display text. The id
 * names the agent the request claims to be, so a decision to let an agent in
 * also checks that `ai.verification.result` is `AIVerificationResult.Pass`.
 * Member names capitalise each word of the id: `chatgpt-agent` is
 * `AIAgentId.ChatgptAgent`, `gptbot` is `AIAgentId.Gptbot`.
 */
export const AIAgentId = {
  Gptbot: "gptbot",
  OaiSearchbot: "oai-searchbot",
  ChatgptUser: "chatgpt-user",
  ChatgptAgent: "chatgpt-agent",
  ClaudeAgent: "claude-agent",
  ClaudeUser: "claude-user",
  ClaudeSearchbot: "claude-searchbot",
  Claudebot: "claudebot",
  ClaudeWeb: "claude-web",
  AnthropicAi: "anthropic-ai",
  GoogleAgent: "google-agent",
  GoogleNotebooklm: "google-notebooklm",
  GeminiDeepResearch: "gemini-deep-research",
  GoogleCloudvertexbot: "google-cloudvertexbot",
  PerplexityUser: "perplexity-user",
  Perplexitybot: "perplexitybot",
  MetaExternalfetcher: "meta-externalfetcher",
  MetaExternalagent: "meta-externalagent",
  MetaWebindexer: "meta-webindexer",
  AmznUser: "amzn-user",
  AmznSearchbot: "amzn-searchbot",
  Amazonbot: "amazonbot",
  MistralaiUser: "mistralai-user",
  Duckassistbot: "duckassistbot",
  Bytespider: "bytespider",
  Ccbot: "ccbot",
  Youbot: "youbot",
  Diffbot: "diffbot",
  CohereAi: "cohere-ai",
  Timpibot: "timpibot",
  Omgili: "omgili",
  Imagesiftbot: "imagesiftbot",
  Ai2bot: "ai2bot",
  Browserbase: "browserbase",
  AnchorBrowser: "anchor-browser",
} as const;
/** One of the agents in {@link AIAgentId}. */
export type AIAgentId = (typeof AIAgentId)[keyof typeof AIAgentId];

/**
 * An AI agent's `provider`: the operator behind it, such as `openai`.
 *
 * Compare `ai.provider` with these, never `ai.provider_name`, which is display
 * text. Like `ai.id`, it names a claim; check `ai.verification.result` before
 * trusting it. Member names capitalise each word: `mistral-ai` is
 * `AIProvider.MistralAi`.
 */
export const AIProvider = {
  Openai: "openai",
  Anthropic: "anthropic",
  Google: "google",
  Perplexity: "perplexity",
  Meta: "meta",
  Amazon: "amazon",
  MistralAi: "mistral-ai",
  Duckduckgo: "duckduckgo",
  Bytedance: "bytedance",
  CommonCrawl: "common-crawl",
  YouCom: "you-com",
  Diffbot: "diffbot",
  Cohere: "cohere",
  Timpi: "timpi",
  WebzIo: "webz-io",
  Imagesift: "imagesift",
  AllenInstituteForAi: "allen-institute-for-ai",
  Browserbase: "browserbase",
  AnchorBrowser: "anchor-browser",
} as const;
/** One of the providers in {@link AIProvider}. */
export type AIProvider = (typeof AIProvider)[keyof typeof AIProvider];

/**
 * An AI agent's `purpose`: what its operator says the traffic is for.
 *
 * - `Training`: collecting content to train models.
 * - `Search`: indexing for an AI answer or search product.
 * - `UserFetch`: reading a page a person asked an assistant to read.
 * - `Agent`: driving a browser on a person's behalf.
 */
export const AIPurpose = {
  Training: "training",
  Search: "search",
  UserFetch: "user_fetch",
  Agent: "agent",
} as const;
/** One of the purposes in {@link AIPurpose}. */
export type AIPurpose = (typeof AIPurpose)[keyof typeof AIPurpose];

/**
 * An AI agent's `runtime`: where it runs. `ProviderCloud` is the operator's
 * own infrastructure, `HostedBrowser` a third party's cloud browser and
 * `UserDevice` a person's own browser.
 */
export const AIRuntime = {
  ProviderCloud: "provider_cloud",
  HostedBrowser: "hosted_browser",
  UserDevice: "user_device",
} as const;
/** One of the runtimes in {@link AIRuntime}. */
export type AIRuntime = (typeof AIRuntime)[keyof typeof AIRuntime];

/**
 * Which check confirmed an AI agent's claimed identity: `Signature`,
 * `IpList`, `ReverseDns` or `None` (it could not be confirmed).
 */
export const AIVerificationMethod = {
  Signature: "signature",
  IpList: "ip_list",
  ReverseDns: "reverse_dns",
  None: "none",
} as const;
/** One of the methods in {@link AIVerificationMethod}. */
export type AIVerificationMethod =
  (typeof AIVerificationMethod)[keyof typeof AIVerificationMethod];

/**
 * Whether an AI agent's claimed identity was confirmed: `Pass` (it comes
 * from the operator it names), `Fail` (the name is borrowed: it did not come
 * from that operator) or `NotAttempted` (it could not be confirmed; the name
 * is only the client's claim).
 */
export const AIVerificationResult = {
  Pass: "pass",
  Fail: "fail",
  NotAttempted: "not_attempted",
} as const;
/** One of the results in {@link AIVerificationResult}. */
export type AIVerificationResult =
  (typeof AIVerificationResult)[keyof typeof AIVerificationResult];

/**
 * The `code` of a `FingerlyAPIError` from `fingerly.deviceCheck`.
 *
 * - `device_check_not_held` (404): no token is held for that call.
 * - `device_check_spent` (409): the call's token was used, a read's by a
 *   read or a write's by a write, or a retry was not the first request.
 * - `device_check_busy` (409): another call is using the token.
 * - `credential_unavailable` (409): the project's Apple key is missing,
 *   refused, or has DeviceCheck off; the token is kept.
 * - `bits_required` (422): a write named neither bit.
 * - `apple_rejected` (422): Apple rejected the token; see `appleStatus`.
 * - `device_check_unavailable` (503): retried automatically, then thrown.
 */
export const DeviceCheckErrorCode = {
  DeviceCheckNotHeld: "device_check_not_held",
  DeviceCheckSpent: "device_check_spent",
  DeviceCheckBusy: "device_check_busy",
  CredentialUnavailable: "credential_unavailable",
  BitsRequired: "bits_required",
  AppleRejected: "apple_rejected",
  DeviceCheckUnavailable: "device_check_unavailable",
} as const;
/** One of the codes in {@link DeviceCheckErrorCode}. */
export type DeviceCheckErrorCode =
  (typeof DeviceCheckErrorCode)[keyof typeof DeviceCheckErrorCode];

/** The `kind` of a `ProxyFailure` passed to the proxy's `onError`. */
export const ProxyFailureKind = {
  Timeout: "timeout",
  Upstream: "upstream",
  Misconfigured: "misconfigured",
} as const;
/** One of the kinds in {@link ProxyFailureKind}. */
export type ProxyFailureKind =
  (typeof ProxyFailureKind)[keyof typeof ProxyFailureKind];

/**
 * The browsers `device.agent.name` can name. That field also names apps,
 * crawlers, AI agents and tools, so it is not a closed set: compare with
 * these and let any other value through.
 */
export const Browser = {
  /** Brave. */
  Brave: "Brave",
  /** Chrome, and a browser that names itself nowhere, such as Vivaldi by default. */
  Chrome: "Chrome",
  /** DuckDuckGo. */
  DuckDuckGo: "DuckDuckGo",
  /** Edge. */
  Edge: "Edge",
  /** Firefox, and Tor Browser on Android, which presents itself as Firefox. */
  Firefox: "Firefox",
  /** Opera. */
  Opera: "Opera",
  /** Safari. */
  Safari: "Safari",
  /** Samsung Internet. */
  SamsungInternet: "Samsung Internet",
  /** Tor Browser. Its version is that of the Firefox it is built on. */
  TorBrowser: "Tor Browser",
  /** Vivaldi, when its user lets it name itself. */
  Vivaldi: "Vivaldi",
  /** Yandex Browser. */
  YandexBrowser: "Yandex Browser",
} as const;
/** One of the values in {@link Browser}. */
export type Browser = (typeof Browser)[keyof typeof Browser];

/**
 * The operating systems `device.os` can name, without a release.
 */
export const OperatingSystem = {
  /** Android. */
  Android: "Android",
  /** ChromeOS. */
  ChromeOs: "ChromeOS",
  /** iOS and iPadOS. */
  Ios: "iOS",
  /** Linux. */
  Linux: "Linux",
  /** macOS. An iPad asking for desktop sites also says macOS. */
  MacOs: "macOS",
  /** Windows. */
  Windows: "Windows",
} as const;
/** One of the values in {@link OperatingSystem}. */
export type OperatingSystem =
  (typeof OperatingSystem)[keyof typeof OperatingSystem];

/**
 * The SDKs `sdk.platform` can name. It is finer than the scoring profile in
 * `device.platform`: a Flutter app on iOS is scored as iOS.
 */
export const SdkPlatform = {
  /** The browser SDK, and the framework packages built on it. */
  Web: "web",
  /** The iOS SDK. */
  Ios: "ios",
  /** The Android SDK. */
  Android: "android",
  /** React Native on iOS. */
  ReactNativeIos: "react-native-ios",
  /** React Native on Android. */
  ReactNativeAndroid: "react-native-android",
  /** Flutter on iOS. */
  FlutterIos: "flutter-ios",
  /** Flutter on Android. */
  FlutterAndroid: "flutter-android",
  /** Lynx on iOS. */
  LynxIos: "lynx-ios",
  /** Lynx on Android. */
  LynxAndroid: "lynx-android",
} as const;
/** One of the values in {@link SdkPlatform}. */
export type SdkPlatform = (typeof SdkPlatform)[keyof typeof SdkPlatform];

/**
 * Which risk profile scored an event: the `source` of an archived document's
 * `risk`.
 */
export const RiskSource = {
  /** The SDK key's own profile. */
  Key: "key",
  /** The organization's profile. */
  Organization: "organization",
  /** The weights the platform ships with. */
  Default: "default",
} as const;
/** One of the values in {@link RiskSource}. */
export type RiskSource = (typeof RiskSource)[keyof typeof RiskSource];

/**
 * The `environment` of a webhook delivery.
 */
export const WebhookEnvironment = {
  /** Sent for production traffic. */
  Live: "live",
  /** Sent for staging and development traffic. */
  Test: "test",
} as const;
/** One of the values in {@link WebhookEnvironment}. */
export type WebhookEnvironment =
  (typeof WebhookEnvironment)[keyof typeof WebhookEnvironment];

/**
 * Why identify requests were refused: the `reason` of an
 * `identification.refused` webhook.
 */
export const RefusalReason = {
  /** The key has expired. */
  ExpiredKey: "expired_key",
  /** The key was revoked. */
  RevokedKey: "revoked_key",
  /** The site is not among the key's allowed origins. */
  OriginNotAllowed: "origin_not_allowed",
  /** A secret key was sent from a mobile app. */
  SecretKeyInApp: "secret_key_in_app",
  /** The production key names no app for the platform. */
  AppNotConfigured: "app_not_configured",
  /** The app is not among the key's allowed apps. */
  AppNotAllowed: "app_not_allowed",
  /** The organization is suspended or closed. */
  OrganizationSuspended: "organization_suspended",
  /** Billing is blocked. */
  BillingBlocked: "billing_blocked",
  /** The organization is out of credit. */
  NoCredit: "no_credit",
  /** A rate limit was exceeded; `scope` says which. */
  RateLimited: "rate_limited",
} as const;
/** One of the values in {@link RefusalReason}. */
export type RefusalReason = (typeof RefusalReason)[keyof typeof RefusalReason];

/**
 * Which limit refused a request: `FingerlyAPIError.rateLimitScope`, and the
 * `scope` of an `identification.refused` webhook for `rate_limited`.
 */
export const RateLimitScope = {
  /** The key's own limit. */
  Key: "key",
  /** The organization's limit. */
  Organization: "organization",
  /** The organization's limit on staging and development traffic together. */
  OrganizationNonproduction: "organization_nonproduction",
  /** The share of the organization's limit that is kept for production. */
  OrganizationReserve: "organization_reserve",
  /** The project's share of the organization's limit. */
  ProjectShare: "project_share",
  /** One visitor address sending too fast with a public key. */
  Address: "address",
  /** The organization's daily allowance, renewed at the next UTC day. Only agent sightings have one. */
  Daily: "daily",
} as const;
/** One of the values in {@link RateLimitScope}. */
export type RateLimitScope =
  (typeof RateLimitScope)[keyof typeof RateLimitScope];

/**
 * An organization's billing status: `previous_status` and `current_status` of
 * a `billing.status_changed` webhook.
 */
export const BillingStatus = {
  /** No payment method on file. Traffic is paid from credit. */
  Free: "free",
  /** A payment method is on file. */
  Active: "active",
  /** A payment failed. Traffic is still accepted. */
  PastDue: "past_due",
  /** Identify requests are refused. */
  Blocked: "blocked",
} as const;
/** One of the values in {@link BillingStatus}. */
export type BillingStatus = (typeof BillingStatus)[keyof typeof BillingStatus];
