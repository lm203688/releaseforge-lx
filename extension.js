'use strict';

/**
 * ReleaseForge — Release Notes Generator (VS Code Extension)
 *
 * Features (v1, free):
 *   - Generate release notes from the git history of the workspace repo
 *     (Conventional Commits grouping: features / fixes / docs / chores)
 *   - Output as a Markdown document you can review and edit
 *   - MCP server (generate_release_notes) for platform AI clients (Copilot)
 *   - "Inline" command from the editor context menu
 *
 * Pro (Phase 2, upcoming): license system is in place (activatePro verifies a
 * key); the buyout link is configured at release. This release is fully free.
 */

const vscode = require('vscode');
const { gitLog, generateMarkdown } = require('./lib/changelog');
const { verifyLicense, readVerifyEndpoint, readBuyoutLink, isPro, savePro } = require('./lib/license');

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand('releaseforge.generate', async () => {
      const repo = findRepo();
      if (!repo) {
        vscode.window.showInformationMessage('ReleaseForge: no git repository found in the workspace.');
        return;
      }
      const commits = await gitLog(repo, 50);
      if (!commits.length) {
        vscode.window.showInformationMessage('ReleaseForge: no commits found in ' + repo + '.');
        return;
      }
      const cfg = readConfig();
      const notes = generateMarkdown(commits, { version: 'unreleased', repoName: cfg.repoName || '' });
      const doc = await vscode.workspace.openTextDocument({ language: 'markdown', content: notes });
      await vscode.window.showTextDocument(doc, { preview: false });
      vscode.window.showInformationMessage('ReleaseForge: generated ' + commits.length + ' commits into a new Markdown document.');
    }),
    vscode.commands.registerCommand('releaseforge.upgradeToPro', async () => {
      const link = readBuyoutLink((k, d) => vscode.workspace.getConfiguration('releaseforge').get(k, d));
      vscode.env.openExternal(vscode.Uri.parse(link));
      vscode.window.showInformationMessage('ReleaseForge Pro is a one-time purchase. After checkout, run "ReleaseForge: Activate Pro" and paste your license key.');
    }),
    vscode.commands.registerCommand('releaseforge.activatePro', async () => {
      if (isPro(context)) {
        vscode.window.showInformationMessage('ReleaseForge Pro is already active.');
        return;
      }
      const key = await vscode.window.showInputBox({
        prompt: 'Paste your ReleaseForge Pro license key',
        ignoreFocusOut: true
      });
      if (!key) return;
      const endpoint = readVerifyEndpoint((k, d) => vscode.workspace.getConfiguration('releaseforge').get(k, d));
      const res = await verifyLicense(endpoint, key);
      if (res.ok) {
        await savePro(context, key);
        vscode.window.showInformationMessage('ReleaseForge Pro activated.');
      } else {
        vscode.window.showErrorMessage('ReleaseForge: ' + res.error);
      }
    })
  );
}

function readConfig() {
  const c = vscode.workspace.getConfiguration('releaseforge');
  return { verifyEndpoint: c.get('verifyEndpoint', ''), repoName: c.get('repoName', '') };
}

function findRepo() {
  for (const folder of vscode.workspace.workspaceFolders || []) {
    if (folder.uri.scheme === 'file') return folder.uri.fsPath;
  }
  return null;
}

function deactivate() {}

module.exports = { activate, deactivate };
