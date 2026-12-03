// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. Defaults MUST stay consistent with the manifest ones.
// -----------------------------------------------------------------------------

export const DEFAULT_CONFIG = {
  host: '', // IP address of the soundbar on the home network
  client_cert: '', // PEM certificate of the JBL One app
  client_key: '', // PEM private key of the JBL One app
  // Seconds between two reads of the bar. Gladys polls at most once a minute:
  // slower intervals are applied by skipping polls (see createPoller).
  poll_frequency: 60,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    host: String(raw.host ?? DEFAULT_CONFIG.host).trim(),
    client_cert: String(raw.client_cert ?? DEFAULT_CONFIG.client_cert),
    client_key: String(raw.client_key ?? DEFAULT_CONFIG.client_key),
    poll_frequency: Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency),
  };
}
