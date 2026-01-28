import test from 'node:test';
import assert from 'node:assert/strict';

import { searchNotes } from '../src/search.js';

test('search returns relevant notes', async () => {
  const notes = [
    { id: '1', text: 'I focus best in the morning', tags: ['focus'], createdAt: '2020-01-01' },
    { id: '2', text: 'Protein helps my energy', tags: ['health'], createdAt: '2020-01-02' },
  ];

  const results = searchNotes(notes, 'focus', { limit: 5 });
  assert.ok(results.length >= 1);
  assert.equal(results[0].id, '1');
});

