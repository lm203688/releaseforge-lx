'use strict';

/**
 * ReleaseForge — Pro licensing (same pattern as the other LxStudio extensions).
 *
 * A license key is verified against the shared license Worker over POST /verify;
 * on success the key is stored in VS Code global state. No telemetry, no other
 * network call. The buyout link is intentionally not bundled here: the Paddle
 * product is created at release, so the upgrade command stays a "coming soon"
 * notice until then (no placeholder priceId).
 */

const DEFAULT_VERIFY_ENDPOINT = 'https://snapmark-license.463102527.workers.dev/verify';

async function verifyLicense(endpoint, license) {
  const url = (endpoint || DEFAULT_VERIFY_ENDPOINT).trim();
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ license })
    });
    if (!res.ok) return { ok: false, error: 'License service returned ' + res.status };
    const data = await res.json().catch(() => ({}));
    if (data.valid) return { ok: true, plan: data.plan, billing: data.billing };
    return { ok: false, error: data.error || 'Invalid license key.' };
  } catch (e) {
    return { ok: false, error: 'Could not reach license service: ' + String(e.message || e) };
  }
}

function readVerifyEndpoint(get) {
  const v = get ? get('verifyEndpoint', DEFAULT_VERIFY_ENDPOINT) : DEFAULT_VERIFY_ENDPOINT;
  return (v === undefined || v === null || v === '') ? DEFAULT_VERIFY_ENDPOINT : String(v).trim();
}

function isPro(context) {
  return Boolean(context.globalState.get('releaseforge_pro', false));
}

function savePro(context, license) {
  return Promise.all([
    context.globalState.update('releaseforge_pro', true),
    context.globalState.update('releaseforge_license', String(license || '').trim())
  ]);
}

module.exports = { verifyLicense, readVerifyEndpoint, isPro, savePro, DEFAULT_VERIFY_ENDPOINT };
