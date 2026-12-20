const CERTIFICATE_ERROR_PATTERN = /(?:ERR_CERT_|ERR_TLS_CERT_|CERT_HAS_EXPIRED|CERTIFICATE|UNABLE_TO_VERIFY_LEAF_SIGNATURE|SELF_SIGNED_CERT|hostname mismatch|certificate verify failed)/i;
const NETWORK_ERROR_PATTERN = /(?:ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ECONNRESET|ETIMEDOUT|EHOSTUNREACH|ENETUNREACH|UND_ERR_CONNECT_TIMEOUT|UND_ERR_SOCKET|ABORT_ERR|ABORTERROR|TIMEOUTERROR|timed? out|timeout|DNS|network|egress|socket hang up|fetch failed)/i;

function collectErrorText(error, seen = new Set(), depth = 0) {
  if (!error || depth > 3 || seen.has(error)) return '';
  if (typeof error !== 'object' && typeof error !== 'string') return '';
  if (typeof error === 'string') return error;
  seen.add(error);
  const parts = [error.code, error.name, error.message, error.type];
  if (error.cause) parts.push(collectErrorText(error.cause, seen, depth + 1));
  return parts.filter(Boolean).join(' ');
}

/**
 * Classifies a failed edge probe without turning an unreachable target into a
 * false security or routing failure. Certificate failures remain FAIL because
 * they are an observed TLS defect; transport/egress failures are INCONCLUSIVO.
 */
export function classifyProbeError(error) {
  const text = collectErrorText(error);
  if (CERTIFICATE_ERROR_PATTERN.test(text)) return 'FAIL';
  if (NETWORK_ERROR_PATTERN.test(text)) return 'INCONCLUSIVO';
  return 'FAIL';
}

export function describeProbeError(error, probeClass = classifyProbeError(error)) {
  const text = collectErrorText(error) || 'erro desconhecido';
  return `${probeClass}: ${text}`;
}

export function applyResultPolicies(results, { strict = false, requireComplete = false } = {}) {
  const normalizedResults = results.map((result) => ({
    ...result,
    status: strict && result.status === 'WARN' ? 'FAIL' : result.status,
  }));
  const summary = {
    pass: normalizedResults.filter((result) => result.status === 'PASS').length,
    fail: normalizedResults.filter((result) => result.status === 'FAIL').length,
    warn: normalizedResults.filter((result) => result.status === 'WARN').length,
    info: normalizedResults.filter((result) => result.status === 'INFO').length,
    notExecuted: normalizedResults.filter((result) => result.status === 'NÃO EXECUTADO').length,
    inconclusive: normalizedResults.filter((result) => result.status === 'INCONCLUSIVO').length,
  };
  summary.exitCode = summary.fail > 0 || (requireComplete && summary.inconclusive > 0) ? 1 : 0;
  return { results: normalizedResults, summary };
}
