/**
 * Simple Vector Store for semantic search
 * Note: This is a basic implementation. For production, use a proper vector database
 */
class VectorStore {
  constructor() {
    this.documents = [];
    this.embeddings = [];
  }

  /**
   * Generate simple embedding (mock - replace with actual embeddings API)
   * In production, use OpenAI embeddings or similar
   */
  generateEmbedding(text) {
    // This is a very basic mock embedding
    // In production, use actual embeddings from OpenAI or other services
    const words = text.toLowerCase().split(/\s+/);
    const embedding = new Array(384).fill(0); // Standard embedding size

    // Simple hash-based embedding (for demonstration only)
    words.forEach((word, index) => {
      for (let i = 0; i < word.length; i++) {
        const charCode = word.charCodeAt(i);
        const position = (charCode + i + index) % embedding.length;
        embedding[position] += 1;
      }
    });

    // Normalize
    const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
    return embedding.map(val => magnitude > 0 ? val / magnitude : 0);
  }

  /**
   * Calculate cosine similarity between two vectors
   */
  cosineSimilarity(vec1, vec2) {
    if (vec1.length !== vec2.length) {
      throw new Error('Vectors must have the same length');
    }

    let dotProduct = 0;
    let magnitude1 = 0;
    let magnitude2 = 0;

    for (let i = 0; i < vec1.length; i++) {
      dotProduct += vec1[i] * vec2[i];
      magnitude1 += vec1[i] * vec1[i];
      magnitude2 += vec2[i] * vec2[i];
    }

    magnitude1 = Math.sqrt(magnitude1);
    magnitude2 = Math.sqrt(magnitude2);

    if (magnitude1 === 0 || magnitude2 === 0) {
      return 0;
    }

    return dotProduct / (magnitude1 * magnitude2);
  }

  /**
   * Add a document to the store
   */
  addDocument(document) {
    const embedding = this.generateEmbedding(document.content);

    const entry = {
      id: document.id || `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      content: document.content,
      metadata: document.metadata || {},
      timestamp: new Date().toISOString(),
      embedding
    };

    this.documents.push(entry);
    this.embeddings.push(embedding);

    return entry;
  }

  /**
   * Add multiple documents
   */
  addDocuments(documents) {
    return documents.map(doc => this.addDocument(doc));
  }

  /**
   * Search for similar documents
   */
  search(query, options = {}) {
    const {
      topK = 5,
      threshold = 0.0,
      filter = null
    } = options;

    const queryEmbedding = this.generateEmbedding(query);

    // Calculate similarities
    const results = this.documents.map((doc, index) => ({
      document: doc,
      similarity: this.cosineSimilarity(queryEmbedding, this.embeddings[index])
    }));

    // Apply filters if provided
    let filteredResults = results;
    if (filter) {
      filteredResults = results.filter(result => {
        return Object.entries(filter).every(([key, value]) => {
          return result.document.metadata[key] === value;
        });
      });
    }

    // Filter by threshold and sort by similarity
    return filteredResults
      .filter(result => result.similarity >= threshold)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, topK)
      .map(result => ({
        id: result.document.id,
        content: result.document.content,
        metadata: result.document.metadata,
        similarity: result.similarity
      }));
  }

  /**
   * Get document by ID
   */
  getDocument(id) {
    return this.documents.find(doc => doc.id === id);
  }

  /**
   * Update document
   */
  updateDocument(id, updates) {
    const index = this.documents.findIndex(doc => doc.id === id);

    if (index === -1) {
      return null;
    }

    this.documents[index] = {
      ...this.documents[index],
      ...updates,
      id: this.documents[index].id, // Keep original ID
      updatedAt: new Date().toISOString()
    };

    // Regenerate embedding if content changed
    if (updates.content) {
      this.embeddings[index] = this.generateEmbedding(updates.content);
    }

    return this.documents[index];
  }

  /**
   * Delete document
   */
  deleteDocument(id) {
    const index = this.documents.findIndex(doc => doc.id === id);

    if (index === -1) {
      return false;
    }

    this.documents.splice(index, 1);
    this.embeddings.splice(index, 1);

    return true;
  }

  /**
   * Get all documents
   */
  getAllDocuments() {
    return this.documents.map(doc => ({
      id: doc.id,
      content: doc.content,
      metadata: doc.metadata,
      timestamp: doc.timestamp
    }));
  }

  /**
   * Clear all documents
   */
  clear() {
    this.documents = [];
    this.embeddings = [];
  }

  /**
   * Get statistics
   */
  getStatistics() {
    return {
      totalDocuments: this.documents.length,
      averageContentLength: this.documents.length > 0
        ? Math.round(this.documents.reduce((sum, doc) => sum + doc.content.length, 0) / this.documents.length)
        : 0,
      embeddingDimension: this.embeddings.length > 0 ? this.embeddings[0].length : 0
    };
  }

  /**
   * Export data
   */
  export() {
    return {
      documents: this.documents.map(doc => ({
        id: doc.id,
        content: doc.content,
        metadata: doc.metadata,
        timestamp: doc.timestamp
      })),
      statistics: this.getStatistics(),
      exportedAt: new Date().toISOString()
    };
  }

  /**
   * Import data
   */
  import(data) {
    if (!data || !Array.isArray(data.documents)) {
      throw new Error('Invalid import data');
    }

    this.clear();

    data.documents.forEach(doc => {
      this.addDocument(doc);
    });

    return {
      imported: data.documents.length,
      timestamp: new Date().toISOString()
    };
  }
}

export default VectorStore;
