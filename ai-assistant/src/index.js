import AIEngine from './core/AIEngine.js';
import KnowledgeTracker from './core/KnowledgeTracker.js';
import MemoryManager from './core/MemoryManager.js';
import VectorStore from './utils/VectorStore.js';
import Analytics from './utils/Analytics.js';

/**
 * Main entry point for Self-Improvement AI Assistant
 * Demonstrates usage of all components
 */
class SelfImprovementAssistant {
  constructor(userId = 'demo-user') {
    this.userId = userId;
    this.aiEngine = new AIEngine({
      model: 'gpt-4-turbo-preview',
      maxContextLength: 10,
      temperature: 0.7
    });

    this.knowledgeTracker = new KnowledgeTracker(userId, './data');
    this.memoryManager = new MemoryManager('./data/memory');
    this.vectorStore = new VectorStore();
    this.analytics = new Analytics(this.knowledgeTracker, this.memoryManager);
  }

  /**
   * Initialize the assistant
   */
  async initialize() {
    console.log('Initializing Self-Improvement AI Assistant...\n');

    await this.knowledgeTracker.initialize();
    await this.memoryManager.initialize();

    console.log('✅ Assistant initialized successfully!\n');
  }

  /**
   * Chat with the assistant
   */
  async chat(message) {
    // Add to short-term memory
    this.memoryManager.addShortTermMemory({
      type: 'user_message',
      content: message
    });

    // Get context
    const knowledgeContext = this.knowledgeTracker.getContextSummary();
    const memoryContext = this.memoryManager.getRecentContext();

    // Process message
    const response = await this.aiEngine.processMessage(message, {
      knowledge: knowledgeContext,
      memory: memoryContext
    });

    // Add response to memory
    this.memoryManager.addShortTermMemory({
      type: 'assistant_message',
      content: response.content
    });

    // Record interaction
    this.knowledgeTracker.recordInteraction('conversation', {
      userMessage: message,
      assistantResponse: response.content
    });

    return response;
  }

  /**
   * Add a goal
   */
  addGoal(goalData) {
    return this.knowledgeTracker.addGoal(goalData);
  }

  /**
   * Track learning on a topic
   */
  learnTopic(topicName, sessionData) {
    return this.knowledgeTracker.trackTopicLearning(topicName, sessionData);
  }

  /**
   * Add an insight
   */
  addInsight(insightData) {
    return this.knowledgeTracker.addInsight(insightData);
  }

  /**
   * Get recommendations
   */
  getRecommendations() {
    return this.knowledgeTracker.getRecommendations();
  }

  /**
   * Get statistics
   */
  getStatistics() {
    return {
      knowledge: this.knowledgeTracker.getStatistics(),
      memory: this.memoryManager.getStatistics()
    };
  }

  /**
   * Generate insights report
   */
  generateInsightsReport() {
    return this.analytics.generateLearningInsights();
  }

  /**
   * Generate progress report
   */
  generateProgressReport(period = 'week') {
    return this.analytics.generateProgressReport(period);
  }

  /**
   * Search knowledge base
   */
  searchKnowledge(query) {
    return this.vectorStore.search(query, { topK: 5 });
  }

  /**
   * Save all data
   */
  async save() {
    await this.knowledgeTracker.save();
    await this.memoryManager.save();
  }

  /**
   * Export all data
   */
  exportData() {
    return {
      userId: this.userId,
      knowledge: this.knowledgeTracker.export(),
      conversation: this.aiEngine.exportConversation(),
      memory: {
        statistics: this.memoryManager.getStatistics(),
        recentContext: this.memoryManager.getRecentContext()
      },
      analytics: this.generateInsightsReport(),
      vectorStore: this.vectorStore.export(),
      exportedAt: new Date().toISOString()
    };
  }
}

// Demo usage
async function demo() {
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║                                                            ║');
  console.log('║        🧠 Self-Improvement AI Assistant Demo 🚀           ║');
  console.log('║                                                            ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  const assistant = new SelfImprovementAssistant('demo-user');
  await assistant.initialize();

  // Demo: Add goals
  console.log('📝 Adding goals...\n');
  const goal1 = assistant.addGoal({
    title: 'Learn JavaScript ES6 features',
    description: 'Master modern JavaScript',
    category: 'programming',
    milestones: ['Arrow functions', 'Promises', 'Async/Await']
  });
  console.log(`✅ Goal added: "${goal1.title}"\n`);

  const goal2 = assistant.addGoal({
    title: 'Improve problem-solving skills',
    description: 'Practice algorithms and data structures',
    category: 'skills'
  });
  console.log(`✅ Goal added: "${goal2.title}"\n`);

  // Demo: Track learning
  console.log('📚 Tracking learning sessions...\n');
  const topic1 = assistant.learnTopic('JavaScript', {
    duration: 60,
    content: 'Studied arrow functions and destructuring',
    keyTakeaways: ['Arrow functions have lexical this', 'Destructuring simplifies code'],
    difficulty: 'medium'
  });
  console.log(`✅ Learning session: "${topic1.name}" - ${topic1.masteryLevel}% mastery\n`);

  // Demo: Chat
  console.log('💬 Chatting with assistant...\n');
  const response1 = await assistant.chat('Hello! I want to improve my programming skills.');
  console.log(`🤖 Assistant: ${response1.content}\n`);

  const response2 = await assistant.chat('What should I focus on next?');
  console.log(`🤖 Assistant: ${response2.content}\n`);

  // Demo: Add insight
  console.log('💡 Adding insights...\n');
  const insight = assistant.addInsight({
    content: 'Arrow functions are great for callbacks but not for methods that need their own this context',
    category: 'programming',
    relatedTopics: ['JavaScript']
  });
  console.log(`✅ Insight added: "${insight.content}"\n`);

  // Demo: Get recommendations
  console.log('✨ Getting recommendations...\n');
  const recommendations = assistant.getRecommendations();
  recommendations.forEach(rec => {
    console.log(`  - ${rec.content} (${rec.priority} priority)`);
  });
  console.log('');

  // Demo: Statistics
  console.log('📊 Statistics:\n');
  const stats = assistant.getStatistics();
  console.log(`  Goals: ${stats.knowledge.totalGoals} total, ${stats.knowledge.activeGoals} active`);
  console.log(`  Topics: ${stats.knowledge.topicsExplored} explored`);
  console.log(`  Interactions: ${stats.knowledge.totalInteractions}`);
  console.log(`  Memory: ${stats.memory.totalMemories} total memories\n`);

  // Demo: Progress report
  console.log('📈 Generating progress report...\n');
  const report = assistant.generateProgressReport('week');
  console.log(`Period: ${report.period}`);
  console.log(`Generated: ${new Date(report.generatedAt).toLocaleString()}\n`);

  console.log('Summary:');
  console.log(`  Completion rate: ${report.summary.completionRate}%`);
  console.log(`  Average progress: ${report.summary.averageProgress}%\n`);

  if (report.highlights.length > 0) {
    console.log('Highlights:');
    report.highlights.forEach(h => {
      if (h.title) {
        console.log(`  ${h.icon || '⭐'} ${h.title}: ${h.description}`);
      } else {
        console.log(`  ✨ ${h.content || h.message}`);
      }
    });
    console.log('');
  }

  // Save all data
  console.log('💾 Saving data...\n');
  await assistant.save();
  console.log('✅ All data saved successfully!\n');

  console.log('🎉 Demo completed!\n');
  console.log('To use the assistant:');
  console.log('  - CLI: npm run cli');
  console.log('  - API Server: npm run server');
  console.log('  - Custom: Import and use SelfImprovementAssistant class\n');
}

// Run demo if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  demo().catch(error => {
    console.error('Error running demo:', error);
    process.exit(1);
  });
}

export default SelfImprovementAssistant;
