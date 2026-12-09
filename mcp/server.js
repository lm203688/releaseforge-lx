#!/usr/bin/env node
/**
 * ReleaseForge — MCP server `generate-release-notes`.
 *
 * A dependency-free JSON-RPC 2.0 server over stdio that exposes the local
 * release-notes generator to platform AI clients (Copilot, Claude Code, any
 * MCP client). Everything runs on the machine; no data leaves it.
 *
 * Tools:
 *   - generate_release_notes : repoPath + optional maxCommits/version
 *                              -> { notes, commitCount }
 *
 * Example MCP config:
 *   { "mcpServers": { "generate-release-notes": {
 *       "command": "node", "args": ["C:/path/to/releaseforge/mcp/server.js"] } } }
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { gitLog, generateMarkdown } = require('../lib/changelog');

const SERVER_INFO = { name: 'generate-release-notes', version: '1.0.0' };
const PROTOCOL_VERSION = '2024-11-05';

const TOOLS = [
  {
    name: 'generate_release_notes',
    description: 'Generate release notes Markdown from a git repository history (Conventional Commits grouping). Runs locally via git; no data leaves the machine.',
    inputSchema: {
      type: 'object',
      properties: {
        repoPath: { type: 'string', description: 'Absolute path to the git repository.' },
        maxCommits: { type: 'number', description: 'Maximum commits to inspect. Defaults to 50.' },
        version: { type: 'string', description: 'Optional release version label. Defaults to "unreleased".' }
      },
      required: ['repoPath']
    }
  }
];

function readStream(stream, onLine) {
  let buf = '';
  stream.on('data', (chunk) => {
    buf += chunk;
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (line) onLine(line);
    }
  });
}

async function callTool(name, args) {
  args = args || {};
  if (name === 'generate_release_notes') {
    const repoPath = String(args.repoPath || '').trim();
    if (!repoPath || !fs.existsSync(repoPath) || !fs.statSync(repoPath).isDirectory()) {
      return { content: [{ type: 'text', text: 'Error: repoPath is not an existing directory.' }], isError: true };
    }
    const commits = await gitLog(repoPath, Number(args.maxCommits) || 50);
    if (!commits.length) {
      return { content: [{ type: 'text', text: 'No commits found in ' + repoPath + '.' }], isError: true };
    }
    const notes = generateMarkdown(commits, { version: String(args.version || 'unreleased') });
    return { content: [{ type: 'text', text: notes }] };
  }
  return { content: [{ type: 'text', text: 'Unknown tool: ' + name }], isError: true };
}

function handleRequest(msg) {
  const { id, method, params } = msg || {};
  if (method === 'initialize') {
    return { jsonrpc: '2.0', id, result: { protocolVersion: PROTOCOL_VERSION, capabilities: { tools: {} }, serverInfo: SERVER_INFO } };
  }
  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: TOOLS } };
  }
  if (method === 'tools/call') {
    const name = params && params.name;
    const args = params && params.arguments;
    return callTool(name, args).then((res) => ({ jsonrpc: '2.0', id, result: res }))
      .catch((e) => ({ jsonrpc: '2.0', id, error: { code: -32603, message: String(e.message || e) } }));
  }
  if (method === 'notifications/initialized') return null;
  if (method) return { jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found: ' + method } };
  return null;
}

readStream(process.stdin, (line) => {
  let msg;
  try { msg = JSON.parse(line); } catch (e) { return; }
  const res = handleRequest(msg);
  if (res) process.stdout.write(JSON.stringify(res) + '\n');
});

process.stdin.on('end', () => process.exit(0));
