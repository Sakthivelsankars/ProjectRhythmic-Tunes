import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs/promises';

import { addNote, loadNotes } from '../src/store.js';

test('store adds and loads notes', async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'self-assist-'));
  try {
    const note = await addNote(dir, { text: 'Test note', tags: 'a,b' });
    assert.ok(note.id);
    assert.equal(note.text, 'Test note');
    assert.deepEqual(note.tags, ['a', 'b']);

    const notes = await loadNotes(dir);
    assert.equal(notes.length, 1);
    assert.equal(notes[0].id, note.id);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

