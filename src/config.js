// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. Defaults MUST stay consistent with the manifest `default`s.
// -----------------------------------------------------------------------------

export const DEFAULT_CONFIG = {
  // Water data changes once a day: asking more often only loads the portal.
  poll_frequency: 3600,
  // Daily volume (liters) above which the `high_consumption` trigger fires.
  // 0 disables the alert.
  daily_threshold: 0,
  // Reserved key (NOT in config_schema), only for integrations declaring both
  // transports. Kept for completeness: this one is cloud only.
  GLADYS_PREFER_LOCAL: true,
};

/**
 * Merge the user config with the defaults, forcing the types (a form sends
 * strings). Credentials are kept as given, never logged.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    username: typeof raw.username === 'string' ? raw.username.trim() : '',
    password: typeof raw.password === 'string' ? raw.password : '',
    poll_frequency: Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency),
    daily_threshold: Number(raw.daily_threshold ?? DEFAULT_CONFIG.daily_threshold),
    GLADYS_PREFER_LOCAL: raw.GLADYS_PREFER_LOCAL !== false,
  };
}

/** True when the credentials needed to call the portal are filled in. */
export function hasCredentials(config) {
  return Boolean(config.username && config.password);
}
