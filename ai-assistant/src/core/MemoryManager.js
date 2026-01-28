import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';
import path from 'path';

/**
 * Memory Manager for context persistence and retrieval
 */
class MemoryManager {
  constructor(storagePath = './data/memory') {
    this.storagePath = storagePath;
    this.shortTermMemory = []; // Recent interactions
    this.longTermMemory = {}; // Persistent knowledge
    this.semanticMemory = {}; // Conceptual knowledge
    this.episodicMemory = []; // Specific events
    this.maxShortTermSize = 50;
  }

  /**
   * Initialize memory storage
   */
  async initialize() {
    try {
      await fs.mkdir(this.storagePath, { recursive: true });
      await this.loadMemories();
    } catch (error) {
      console.log('Initializing new memory storage');
    }
  }

  /**
   * Store short-term memory (recent context)
   */
  addShortTermMemory(data) {
    const memory = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      type: data.type || 'interaction',
      content: data.content,
      metadata: data.metadata || {}
    };

    this.shortTermMemory.push(memory);

    // Keep only recent memories
    if (this.shortTermMemory.length > this.maxShortTermSize) {
      const overflow = this.shortTermMemory.shift();
      // Move important memories to long-term
      if (overflow.metadata.important) {
        this.addLongTermMemory(overflow);
      }
    }

    return memory;
  }

  /**
   * Store long-term memory (persistent knowledge)
   */
  addLongTermMemory(data) {
    const key = data.key || uuidv4();

    this.longTermMemory[key] = {
      id: key,
      timestamp: new Date().toISOString(),
      content: data.content,
      type: data.type || 'fact',
      accessCount: 0,
      lastAccessed: new Date().toISOString(),
      tags: data.tags || [],
      metadata: data.metadata || {}
    };

    return this.longTermMemory[key];
  }

  /**
   * Store semantic memory (concepts and relationships)
   */
  addSemanticMemory(concept, relations = {}) {
    if (!this.semanticMemory[concept]) {
      this.semanticMemory[concept] = {
        concept,
        createdAt: new Date().toISOString(),
        relations: {},
        strength: 1,
        accessCount: 0
      };
    }

    const memory = this.semanticMemory[concept];

    // Add or update relations
    Object.entries(relations).forEach(([relationType, targets]) => {
      if (!memory.relations[relationType]) {
        memory.relations[relationType] = [];
      }

      if (Array.isArray(targets)) {
        targets.forEach(target => {
          if (!memory.relations[relationType].includes(target)) {
            memory.relations[relationType].push(target);
          }
        });
      } else {
        if (!memory.relations[relationType].includes(targets)) {
          memory.relations[relationType].push(targets);
        }
      }
    });

    memory.lastUpdated = new Date().toISOString();
    memory.strength = Math.min(10, memory.strength + 0.1);

    return memory;
  }

  /**
   * Store episodic memory (specific events)
   */
  addEpisodicMemory(event) {
    const memory = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      event: event.type,
      description: event.description,
      context: event.context || {},
      emotions: event.emotions || [],
      outcome: event.outcome || null,
      significance: event.significance || 'medium'
    };

    this.episodicMemory.push(memory);

    // Keep only significant episodes (limit storage)
    if (this.episodicMemory.length > 500) {
      this.episodicMemory = this.episodicMemory
        .sort((a, b) => {
          const sigOrder = { high: 3, medium: 2, low: 1 };
          return sigOrder[b.significance] - sigOrder[a.significance];
        })
        .slice(0, 500);
    }

    return memory;
  }

  /**
   * Retrieve memories by query
   */
  recall(query) {
    const results = {
      shortTerm: [],
      longTerm: [],
      semantic: [],
      episodic: []
    };

    const queryLower = query.toLowerCase();
    const queryWords = queryLower.split(/\s+/);

    // Search short-term memory
    results.shortTerm = this.shortTermMemory.filter(mem => {
      const content = JSON.stringify(mem.content).toLowerCase();
      return queryWords.some(word => content.includes(word));
    });

    // Search long-term memory
    results.longTerm = Object.values(this.longTermMemory).filter(mem => {
      const content = JSON.stringify(mem.content).toLowerCase();
      const tags = mem.tags.join(' ').toLowerCase();
      return queryWords.some(word => content.includes(word) || tags.includes(word));
    }).map(mem => {
      mem.accessCount++;
      mem.lastAccessed = new Date().toISOString();
      return mem;
    });

    // Search semantic memory
    results.semantic = Object.values(this.semanticMemory).filter(mem => {
      const concept = mem.concept.toLowerCase();
      const relations = JSON.stringify(mem.relations).toLowerCase();
      return queryWords.some(word => concept.includes(word) || relations.includes(word));
    }).map(mem => {
      mem.accessCount++;
      return mem;
    });

    // Search episodic memory
    results.episodic = this.episodicMemory.filter(mem => {
      const content = JSON.stringify(mem).toLowerCase();
      return queryWords.some(word => content.includes(word));
    });

    return results;
  }

  /**
   * Get recent context for AI
   */
  getRecentContext(limit = 10) {
    return {
      recentInteractions: this.shortTermMemory.slice(-limit),
      relevantFacts: Object.values(this.longTermMemory)
        .sort((a, b) => new Date(b.lastAccessed) - new Date(a.lastAccessed))
        .slice(0, limit),
      activeConcepts: Object.values(this.semanticMemory)
        .sort((a, b) => b.strength - a.strength)
        .slice(0, 5)
    };
  }

  /**
   * Consolidate memories (move important short-term to long-term)
   */
  consolidate() {
    const consolidatedCount = 0;

    // Find important short-term memories
    const importantMemories = this.shortTermMemory.filter(mem =>
      mem.metadata.important ||
      (mem.metadata.userRating && mem.metadata.userRating >= 4)
    );

    importantMemories.forEach(mem => {
      this.addLongTermMemory({
        content: mem.content,
        type: mem.type,
        tags: mem.metadata.tags || [],
        metadata: mem.metadata
      });
    });

    return {
      consolidated: importantMemories.length,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Forget old or irrelevant memories
   */
  forget(criteria = {}) {
    const beforeCount = {
      shortTerm: this.shortTermMemory.length,
      longTerm: Object.keys(this.longTermMemory).length,
      semantic: Object.keys(this.semanticMemory).length,
      episodic: this.episodicMemory.length
    };

    // Forget old short-term memories
    if (criteria.olderThan) {
      const cutoffDate = new Date(Date.now() - criteria.olderThan);
      this.shortTermMemory = this.shortTermMemory.filter(
        mem => new Date(mem.timestamp) > cutoffDate
      );
    }

    // Forget rarely accessed long-term memories
    if (criteria.minAccessCount !== undefined) {
      Object.keys(this.longTermMemory).forEach(key => {
        if (this.longTermMemory[key].accessCount < criteria.minAccessCount) {
          delete this.longTermMemory[key];
        }
      });
    }

    // Decay semantic memory strength
    Object.values(this.semanticMemory).forEach(mem => {
      mem.strength *= 0.99; // Decay factor
      if (mem.strength < 0.1) {
        delete this.semanticMemory[mem.concept];
      }
    });

    const afterCount = {
      shortTerm: this.shortTermMemory.length,
      longTerm: Object.keys(this.longTermMemory).length,
      semantic: Object.keys(this.semanticMemory).length,
      episodic: this.episodicMemory.length
    };

    return {
      before: beforeCount,
      after: afterCount,
      removed: {
        shortTerm: beforeCount.shortTerm - afterCount.shortTerm,
        longTerm: beforeCount.longTerm - afterCount.longTerm,
        semantic: beforeCount.semantic - afterCount.semantic,
        episodic: beforeCount.episodic - afterCount.episodic
      }
    };
  }

  /**
   * Get memory statistics
   */
  getStatistics() {
    return {
      shortTermCount: this.shortTermMemory.length,
      longTermCount: Object.keys(this.longTermMemory).length,
      semanticCount: Object.keys(this.semanticMemory).length,
      episodicCount: this.episodicMemory.length,
      totalMemories: this.shortTermMemory.length +
        Object.keys(this.longTermMemory).length +
        Object.keys(this.semanticMemory).length +
        this.episodicMemory.length,
      mostAccessedLongTerm: Object.values(this.longTermMemory)
        .sort((a, b) => b.accessCount - a.accessCount)
        .slice(0, 5)
        .map(m => ({ id: m.id, accessCount: m.accessCount })),
      strongestConcepts: Object.values(this.semanticMemory)
        .sort((a, b) => b.strength - a.strength)
        .slice(0, 5)
        .map(m => ({ concept: m.concept, strength: m.strength }))
    };
  }

  /**
   * Save all memories to disk
   */
  async save() {
    try {
      const data = {
        shortTermMemory: this.shortTermMemory,
        longTermMemory: this.longTermMemory,
        semanticMemory: this.semanticMemory,
        episodicMemory: this.episodicMemory,
        savedAt: new Date().toISOString()
      };

      await fs.writeFile(
        path.join(this.storagePath, 'memory.json'),
        JSON.stringify(data, null, 2)
      );

      return true;
    } catch (error) {
      console.error('Error saving memories:', error);
      return false;
    }
  }

  /**
   * Load memories from disk
   */
  async loadMemories() {
    try {
      const data = await fs.readFile(
        path.join(this.storagePath, 'memory.json'),
        'utf-8'
      );

      const parsed = JSON.parse(data);
      this.shortTermMemory = parsed.shortTermMemory || [];
      this.longTermMemory = parsed.longTermMemory || {};
      this.semanticMemory = parsed.semanticMemory || {};
      this.episodicMemory = parsed.episodicMemory || [];

      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Clear all memories
   */
  clearAll() {
    this.shortTermMemory = [];
    this.longTermMemory = {};
    this.semanticMemory = {};
    this.episodicMemory = [];
  }
}

export default MemoryManager;
