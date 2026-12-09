'use strict';

/**
 * ReleaseForge — changelog generation from a git repository.
 *
 * Reads `git log` for the latest commits, classifies them by Conventional
 * Commits type, and renders a release-notes Markdown document. Everything
 * runs locally via git; no data leaves the machine.
 */

const { execFile } = require('child_process');

/** Read the last `max` commits from the repo at `repoPath`. Returns [{hash, subject, body}]. */
function gitLog(repoPath, max) {
  return new Promise((resolve) => {
    const limit = Math.max(1, Number(max) || 50);
    execFile('git', ['-C', repoPath, 'log', '--pretty=format:%H|%s|%b', '--max-count=' + limit], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }, (err, stdout) => {
      if (err) return resolve([]);
      resolve(String(stdout || '').split('\n').filter(Boolean).map((line) => {
        const parts = line.split('|');
        return { hash: parts[0] || '', subject: parts[1] || '', body: (parts[2] || '').trim() };
      }));
    });
  });
}

/** Map a conventional commit subject to a release-notes group key. */
function classify(subject) {
  const m = String(subject || '').match(/^([a-zA-Z]+)(\(.*?\))?!?:\s*/);
  const type = m ? m[1].toLowerCase() : '';
  if (['feat', 'feature'].includes(type)) return 'features';
  if (['fix', 'bugfix'].includes(type)) return 'fixes';
  if (['docs', 'doc'].includes(type)) return 'docs';
  if (['refactor', 'refact', 'ref'].includes(type)) return 'refactors';
  if (['perf', 'performance', 'optimize', 'opt'].includes(type)) return 'performance';
  if (['test'].includes(type)) return 'tests';
  if (['chore', 'build', 'ci', 'style', 'revert'].includes(type)) return 'chores';
  return 'other';
}

const GROUPS = [
  ['features', 'Features'],
  ['fixes', 'Fixes'],
  ['docs', 'Docs'],
  ['refactors', 'Refactors'],
  ['performance', 'Performance'],
  ['tests', 'Tests'],
  ['chores', 'Chores'],
  ['other', 'Other']
];

/** Group commits by classify(). */
function parseCommits(commits) {
  const out = {};
  for (const [key] of GROUPS) out[key] = [];
  for (const c of commits || []) out[classify(c.subject)].push(c);
  return out;
}

/** Render release-notes Markdown from commits. opts = { version, repoName }. */
function generateMarkdown(commits, opts) {
  opts = opts || {};
  const groups = parseCommits(commits);
  const version = opts.version || 'unreleased';
  const name = opts.repoName ? opts.repoName + ' ' : '';
  const lines = ['# ' + name + 'Release ' + version, ''];
  const highlights = groups.features.slice(0, 3).concat(groups.fixes.slice(0, 2));
  if (highlights.length) {
    lines.push('## Highlights', '');
    for (const c of highlights) lines.push('- ' + c.subject);
    lines.push('');
  }
  for (const [key, title] of GROUPS) {
    const items = groups[key];
    if (!items.length) continue;
    lines.push('## ' + title, '');
    for (const c of items) lines.push('- ' + c.subject + (c.hash ? ' (' + c.hash.slice(0, 7) + ')' : ''));
    lines.push('');
  }
  if (lines.length <= 3) lines.push('_No conventional commits found. Check your commit messages or add entries manually._');
  return lines.join('\n').trimEnd() + '\n';
}

module.exports = { gitLog, classify, parseCommits, generateMarkdown, GROUPS };
