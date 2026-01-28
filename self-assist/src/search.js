import MiniSearch from 'minisearch';

export function buildIndex(notes) {
  const miniSearch = new MiniSearch({
    fields: ['text', 'tags'],
    storeFields: ['id', 'text', 'tags', 'createdAt'],
    searchOptions: {
      boost: { text: 2 },
      fuzzy: 0.2,
      prefix: true,
    },
  });
  miniSearch.addAll(notes);
  return miniSearch;
}

export function searchNotes(notes, query, { limit = 8 } = {}) {
  const q = String(query ?? '').trim();
  if (!q) return [];
  const index = buildIndex(notes);
  return index.search(q).slice(0, limit);
}

