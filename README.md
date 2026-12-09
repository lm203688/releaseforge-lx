# ReleaseForge — Release Notes Generator

Generate release notes from your git history — locally, fast, no upload. Conventional Commits grouping (features / fixes / docs / chores), editable Markdown output, and an MCP server for platform AI clients (Copilot).

---

## Features

### Free
- **Generate Release Notes** — reads the last commits of the workspace git repository and renders a release-notes Markdown document (Conventional Commits grouping)
- **Inline command** — right-click any editor to generate release notes from the context menu
- **MCP server** — `generate_release_notes` tool callable from Copilot / any MCP client
- **Editable output** — the result opens as a normal Markdown document you can edit, version, and commit
- **Multi-repo aware** — works with any folder that is a git repository

### Pro ($9 one-time) [Phase 2 - Upcoming]
> Phase 1 (current release) is fully free. The license system is in place; Pro features below ship in a future update.

- Custom release-note templates [Phase 2 - Upcoming]
- Automatic semantic version bump from commit types [Phase 2 - Upcoming]
- Commit message conventional-conventions linting [Phase 2 - Upcoming]

---

## Getting Started

1. Open a folder that is a git repository
2. Right-click in the editor → **ReleaseForge: Generate Release Notes** (or `Ctrl+Shift+P` → the same command)
3. A new Markdown document opens with the generated notes — review and edit, then save it as `CHANGELOG.md` or a release draft

---

## MCP server (Copilot / AI clients)

Add to your MCP configuration (VS Code: `.vscode/mcp.json` or user settings):

```json
{
  "mcpServers": {
    "generate-release-notes": {
      "command": "node",
      "args": ["C:/path/to/releaseforge/mcp/server.js"]
    }
  }
}
```

Then call the tool `generate_release_notes` with `repoPath` (and optional `maxCommits`, `version`). Everything runs locally via `git`; no data leaves your machine.

---

## Activation

Pro is a Phase 2 feature — this release is fully free. The license system is in place: use **ReleaseForge: Activate Pro License** to verify a key against our license Worker when Pro ships. The only network call in the whole extension is that license `/verify` request.

---

## Configuration

| Setting | Default | Description |
|---|---|---|
| `releaseforge.verifyEndpoint` | `https://snapmark-license.463102527.workers.dev/verify` | License service URL |
| `releaseforge.repoName` | *(empty)* | Optional repo name shown in the generated release notes header |

---

## Privacy

- All git commands (`git log`) run **locally** on your machine
- **Zero** external data collection — no telemetry, no analytics, no upload
- Only network call: HTTPS POST to the license worker when activating Pro (body = `{license: "..."}`)
- Your source code and commit history never leave your machine

---

## Structured data

```json
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "ReleaseForge",
  "description": "Generate release notes from git history (Conventional Commits grouping). Local, fast, no upload. MCP-callable.",
  "applicationCategory": "DeveloperTools",
  "operatingSystem": "Windows, macOS, Linux",
  "offers": { "@type": "Offer", "price": "9", "priceCurrency": "USD", "availability": "https://schema.org/InStock" },
  "featureList": ["Generate release notes from git history", "Conventional Commits grouping", "Editable Markdown output", "MCP server for AI clients", "100% local, no upload"]
}
```

## Verified facts

- **Storage**: 100% local — git history is read on your machine, nothing uploaded
- **Format**: Markdown release notes with Conventional Commits grouping (features / fixes / docs / chores)
- **Price**: $9 one-time (Pro); Free tier is unlimited for basic changelog generation
- **AI integration**: MCP server (`generate_release_notes`) for Copilot and other MCP clients
- **Privacy**: No servers, no accounts, no telemetry — the only network call is the Pro license verify

## Comparison

| ReleaseForge | Alternatives |
|---|---|
| $9 once | Subscription $5-20/mo |
| 100% local git | Cloud + account required |
| MCP-callable | Often manual only |

## FAQ

**Q: Where does my git data go?**
A: Nowhere — `git log` runs locally and the generated notes open as a local Markdown document.

**Q: Is there a free version?**
A: Yes — basic release-note generation from git history is free and unlimited. Pro (custom templates, auto version bump) is a Phase 2 feature.

**Q: Does it work with Copilot?**
A: Yes — the bundled MCP server exposes `generate_release_notes` to any MCP client, including GitHub Copilot.

**Q: What does Pro cost?**
A: $9 one-time, no subscription.

## Differentiator

One-time price + 100% local git + MCP-callable release-notes generation.

---

## License

MIT.
