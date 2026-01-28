import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const NOTES_FILE = 'notes.jsonl';

export function notesPath(dataDir) {
  return path.join(dataDir, NOTES_FILE);
}

export async function ensureDataDir(dataDir) {
  await fs.mkdir(dataDir, { recursive: true });
}

export async function loadNotes(dataDir) {
  const filePath = notesPath(dataDir);
  try {
    const contents = await fs.readFile(filePath, 'utf8');
    return contents
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  } catch (error) {
    if (error && error.code === 'ENOENT') return [];
    throw error;
  }
}

export function normalizeTags(tags) {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags.map((t) => String(t).trim()).filter(Boolean);
  return String(tags)
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

export async function addNote(dataDir, { text, tags = [] }) {
  await ensureDataDir(dataDir);

  const note = {
    id: crypto.randomUUID(),
    text: String(text ?? '').trim(),
    tags: normalizeTags(tags),
    createdAt: new Date().toISOString(),
  };

  if (!note.text) throw new Error('Note text is required');

  const filePath = notesPath(dataDir);
  await fs.appendFile(filePath, `${JSON.stringify(note)}\n`, 'utf8');
  return note;
}

