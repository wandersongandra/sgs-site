import assert from 'node:assert/strict';
import { applyResultPolicies, classifyProbeError } from './verify-deploy-core.mjs';

assert.equal(classifyProbeError({ code: 'ERR_CERT_HAS_EXPIRED', message: 'certificate expired' }), 'FAIL');
assert.equal(classifyProbeError({ code: 'ERR_TLS_CERT_ALTNAME_INVALID', message: 'hostname mismatch' }), 'FAIL');
assert.equal(classifyProbeError({ code: 'ENOTFOUND', message: 'getaddrinfo ENOTFOUND target.example' }), 'INCONCLUSIVO');
assert.equal(classifyProbeError({ code: 'ECONNREFUSED', message: 'connect refused' }), 'INCONCLUSIVO');
assert.equal(classifyProbeError({ name: 'TimeoutError', message: 'The operation timed out' }), 'INCONCLUSIVO');

const wrongHeader = applyResultPolicies([
  { target: 'fixture', check: 'HSTS', status: 'FAIL' },
]);
assert.equal(wrongHeader.results[0].status, 'FAIL', 'Resposta HTTP incorreta continua sendo FAIL.');
assert.equal(wrongHeader.summary.exitCode, 1);

const strict = applyResultPolicies([
  { target: 'fixture', check: 'redirect de zona', status: 'WARN' },
  { target: 'fixture', check: 'DNS', status: 'INCONCLUSIVO' },
], { strict: true });
assert.equal(strict.results[0].status, 'FAIL', '--strict deve promover WARN a FAIL.');
assert.equal(strict.results[1].status, 'INCONCLUSIVO', '--strict não deve promover INCONCLUSIVO.');
assert.equal(strict.summary.exitCode, 1, 'O FAIL promovido deve resultar em exit 1.');

const complete = applyResultPolicies([
  { target: 'fixture', check: 'DNS', status: 'INCONCLUSIVO' },
], { requireComplete: true });
assert.equal(complete.summary.exitCode, 1, '--require-complete deve falhar com INCONCLUSIVO.');

console.log('qa-verifier-classify: certificado=FAIL; DNS/timeout/refused=INCONCLUSIVO; resposta incorreta=FAIL; strict e require-complete verificados');
