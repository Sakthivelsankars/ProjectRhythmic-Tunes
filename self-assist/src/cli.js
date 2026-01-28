#!/usr/bin/env node
import fs from 'node:fs/promises';

import { resolveDataDir } from './paths.js';
import { addNote, ensureDataDir, loadNotes } from './store.js';
import { searchNotes } from './search.js';
import { chatCompletions } from './llm.js';
import { buildUserPrompt, SYSTEM_PROMPT } from './prompts.js';

function printHelp() {
  process.stdout.write(`self-assist - local-first self-improvement assistant

Usage:
  self-assist init [--dir <path>]
  self-assist add <text> [--tags a,b] [--dir <path>]
  self-assist list [--dir <path>]
  self-assist search <query> [--limit 8] [--dir <path>]
  self-assist ask <question> [--k 6] [--model <name>] [--base-url <url>] [--api-key <key>] [--dir <path>]

Env:
  SELF_ASSIST_DIR  Override data directory
  OPENAI_API_KEY   Default API key (if not using --api-key)
  OPENAI_BASE_URL  Default base URL (if not using --base-url)
  OPENAI_MODEL     Default model (if not using --model)

Examples:
  self-assist init
  self-assist add "I focus best in the morning" --tags habit,focus
  self-assist search focus
  self-assist ask "Make a 7-day plan to improve focus"
`);
}

function parseArgs(argv) {
  const positional = [];
  const flags = {};

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) {
      positional.push(token);
      continue;
    }
    const key = token.slice(2);
    const next = argv[i + 1];
    if (next && !next.startsWith('--')) {
      flags[key] = next;
      i += 1;
    } else {
      flags[key] = true;
    }
  }

  return { positional, flags };
}

function formatNoteLine(note) {
  const tags = (note.tags || []).join(',') || '-';
  return `${note.id}  ${note.createdAt}  tags=${tags}\n${note.text}`;
}

async function cmdInit({ dataDir }) {
  await ensureDataDir(dataDir);
  const marker = `${dataDir}/notes.jsonl`;
  process.stdout.write(`Initialized: ${marker}\n`);
}

async function cmdAdd({ dataDir, text, tags }) {
  const note = await addNote(dataDir, { text, tags });
  process.stdout.write(`Added note: ${note.id}\n`);
}

async function cmdList({ dataDir }) {
  const notes = await loadNotes(dataDir);
  if (!notes.length) {
    process.stdout.write('No notes yet. Use: self-assist add "..."\n');
    return;
  }
  for (const note of notes.slice().reverse()) {
    process.stdout.write(`${formatNoteLine(note)}\n\n`);
  }
}

async function cmdSearch({ dataDir, query, limit }) {
  const notes = await loadNotes(dataDir);
  const results = searchNotes(notes, query, { limit });
  if (!results.length) {
    process.stdout.write('No matches.\n');
    return;
  }
  for (const hit of results) {
    process.stdout.write(`${formatNoteLine(hit)}\n\n`);
  }
}

async function cmdAsk({ dataDir, question, k, model, baseUrl, apiKey }) {
  const notes = await loadNotes(dataDir);
  const hits = searchNotes(notes, question, { limit: k });
  const retrievedNotes = hits.map((h) => ({
    id: h.id,
    text: h.text,
    tags: h.tags,
    createdAt: h.createdAt,
  }));

  const content = await chatCompletions({
    baseUrl,
    apiKey,
    model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: buildUserPrompt({ question, retrievedNotes }) },
    ],
  });

  process.stdout.write(`${content.trim()}\n`);
}

async function main() {
  const [, , cmd, ...rest] = process.argv;
  if (!cmd || cmd === 'help' || cmd === '--help' || cmd === '-h') {
    printHelp();
    process.exitCode = 0;
    return;
  }

  const { positional, flags } = parseArgs(rest);
  const dataDir = resolveDataDir({ dirFlag: flags.dir });

  try {
    if (cmd === 'init') {
      await cmdInit({ dataDir });
      return;
    }
    if (cmd === 'add') {
      const text = positional.join(' ').trim();
      await cmdAdd({ dataDir, text, tags: flags.tags });
      return;
    }
    if (cmd === 'list') {
      await cmdList({ dataDir });
      return;
    }
    if (cmd === 'search') {
      const query = positional.join(' ').trim();
      const limit = Number(flags.limit || 8);
      await cmdSearch({ dataDir, query, limit });
      return;
    }
    if (cmd === 'ask') {
      const question = positional.join(' ').trim();
      if (!question) throw new Error('Question is required');

      const model = String(flags.model || process.env.OPENAI_MODEL || 'gpt-4o-mini');
      const baseUrl = String(flags['base-url'] || process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1');
      const apiKey = String(flags['api-key'] || process.env.OPENAI_API_KEY || '');
      const k = Number(flags.k || 6);
      await cmdAsk({ dataDir, question, k, model, baseUrl, apiKey });
      return;
    }
    if (cmd === 'export') {
      const notes = await loadNotes(dataDir);
      process.stdout.write(`${JSON.stringify(notes, null, 2)}\n`);
      return;
    }
    if (cmd === 'wipe') {
      if (!flags.yes) throw new Error('Refusing to wipe without --yes');
      await fs.rm(dataDir, { recursive: true, force: true });
      process.stdout.write(`Wiped: ${dataDir}\n`);
      return;
    }

    throw new Error(`Unknown command: ${cmd}`);
  } catch (error) {
    process.stderr.write(`${error?.message || String(error)}\n`);
    process.exitCode = 1;
  }
}

await main();

