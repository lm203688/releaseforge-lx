# Privacy Policy — ReleaseForge

**Effective date:** 2026-12-09
**Contact:** support@lxstudio.app

## 1. Overview

ReleaseForge is a Visual Studio Code extension that generates release notes from the git history of a repository. This Privacy Policy describes how ReleaseForge handles your data.

## 2. Data We Collect

ReleaseForge collects **no personal data** from your code or files. The only data transmitted externally is:

- **License key** (when activating Pro): sent as `{ "license": "..." }` via HTTPS POST to our license verification endpoint (`snapmark-license.463102527.workers.dev`). This is the sole network call performed by the extension.
- **Purchase email**: recorded server-side by Paddle (our merchant-of-record) at the time of purchase; not accessed by ReleaseForge.

## 3. Data We Do NOT Collect

- Source code content (your files never leave your machine)
- Commit history beyond what is needed to run local `git log`
- Email addresses (unless you explicitly provide them during purchase through Paddle)
- Usage analytics, telemetry, or crash reports
- IP addresses (the license Worker does not log them)

## 4. Local Processing

All git operations — `git log` — execute locally on your machine via Node.js `child_process`. No source code, file contents, or repository metadata are uploaded or transmitted anywhere.

## 5. Third-Party Services

| Service | Purpose | Data shared |
|---|---|---|
| **Paddle** (paddle.com) | Payment processing & Merchant of Record | Purchase email, transaction ID (handled by Paddle per their privacy policy) |
| **Cloudflare Workers** | License issuance & verification | License key string only (short-lived) |
| **VS Code Marketplace** (marketplace.visualstudio.com) | Extension distribution | Standard marketplace metadata (extension name, version, publisher) |

## 6. Data Retention

- License keys stored in Cloudflare KV are retained for audit purposes. When a subscription expires, the key is marked `expired` in KV and no longer validates, but the record is not deleted.
- No other persistent storage exists outside your VS Code instance.

## 7. Contact

Questions about this policy: support@lxstudio.app
