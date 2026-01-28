import readline from 'readline';
import AIEngine from './core/AIEngine.js';
import KnowledgeTracker from './core/KnowledgeTracker.js';
import MemoryManager from './core/MemoryManager.js';

/**
 * Interactive CLI for Self-Improvement AI Assistant
 */
class AssistantCLI {
  constructor() {
    this.aiEngine = new AIEngine({
      model: 'gpt-4-turbo-preview',
      maxContextLength: 10
    });

    this.knowledgeTracker = new KnowledgeTracker('cli-user', './data');
    this.memoryManager = new MemoryManager('./data/memory');

    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: '\n🤖 You: '
    });

    this.isRunning = false;
  }

  /**
   * Initialize the assistant
   */
  async initialize() {
    await this.knowledgeTracker.initialize();
    await this.memoryManager.initialize();

    console.clear();
    this.printBanner();
    this.printHelp();
  }

  /**
   * Print welcome banner
   */
  printBanner() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║                                                            ║');
    console.log('║        🧠 Self-Improvement AI Assistant 🚀                 ║');
    console.log('║                                                            ║');
    console.log('║     Your Personal AI for Learning & Self-Knowledge        ║');
    console.log('║                                                            ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');
  }

  /**
   * Print help information
   */
  printHelp() {
    console.log('Available Commands:');
    console.log('  /help          - Show this help message');
    console.log('  /goal [title]  - Add a new goal');
    console.log('  /goals         - List all goals');
    console.log('  /progress [id] - Update goal progress');
    console.log('  /learn [topic] - Start learning session');
    console.log('  /topics        - List all learning topics');
    console.log('  /stats         - Show learning statistics');
    console.log('  /insights      - Show recent insights');
    console.log('  /recommend     - Get recommendations');
    console.log('  /memory        - Show memory statistics');
    console.log('  /history       - Show conversation history');
    console.log('  /export        - Export your data');
    console.log('  /clear         - Clear screen');
    console.log('  /quit          - Exit assistant\n');
    console.log('Or just chat naturally with the assistant!\n');
  }

  /**
   * Start the CLI
   */
  async start() {
    await this.initialize();

    this.isRunning = true;

    this.rl.prompt();

    this.rl.on('line', async (input) => {
      const trimmed = input.trim();

      if (!trimmed) {
        this.rl.prompt();
        return;
      }

      await this.processInput(trimmed);

      if (this.isRunning) {
        this.rl.prompt();
      }
    });

    this.rl.on('close', () => {
      this.handleQuit();
    });
  }

  /**
   * Process user input
   */
  async processInput(input) {
    // Handle commands
    if (input.startsWith('/')) {
      await this.handleCommand(input);
      return;
    }

    // Regular conversation
    await this.handleConversation(input);
  }

  /**
   * Handle commands
   */
  async handleCommand(input) {
    const [command, ...args] = input.split(' ');
    const argument = args.join(' ');

    switch (command.toLowerCase()) {
      case '/help':
        this.printHelp();
        break;

      case '/goal':
        await this.handleAddGoal(argument);
        break;

      case '/goals':
        await this.handleListGoals();
        break;

      case '/progress':
        await this.handleUpdateProgress(argument);
        break;

      case '/learn':
        await this.handleLearnTopic(argument);
        break;

      case '/topics':
        await this.handleListTopics();
        break;

      case '/stats':
        await this.handleShowStats();
        break;

      case '/insights':
        await this.handleShowInsights();
        break;

      case '/recommend':
        await this.handleRecommendations();
        break;

      case '/memory':
        await this.handleMemoryStats();
        break;

      case '/history':
        await this.handleShowHistory();
        break;

      case '/export':
        await this.handleExport();
        break;

      case '/clear':
        console.clear();
        this.printBanner();
        break;

      case '/quit':
      case '/exit':
        this.handleQuit();
        break;

      default:
        console.log(`\n❌ Unknown command: ${command}`);
        console.log('Type /help to see available commands\n');
    }
  }

  /**
   * Handle normal conversation
   */
  async handleConversation(input) {
    try {
      // Add to memory
      this.memoryManager.addShortTermMemory({
        type: 'user_message',
        content: input
      });

      // Get context
      const knowledgeContext = this.knowledgeTracker.getContextSummary();
      const memoryContext = this.memoryManager.getRecentContext();

      // Process message
      const response = await this.aiEngine.processMessage(input, {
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
        userMessage: input,
        assistantResponse: response.content
      });

      console.log(`\n🤖 Assistant: ${response.content}\n`);

      // Save periodically
      await this.knowledgeTracker.save();
      await this.memoryManager.save();
    } catch (error) {
      console.log(`\n❌ Error: ${error.message}\n`);
    }
  }

  /**
   * Handle adding a goal
   */
  async handleAddGoal(input) {
    if (!input) {
      console.log('\n❌ Please provide a goal title: /goal [title]\n');
      return;
    }

    const goal = this.knowledgeTracker.addGoal({
      title: input,
      description: '',
      category: 'personal'
    });

    console.log(`\n✅ Goal added: "${goal.title}" (ID: ${goal.id})\n`);
    await this.knowledgeTracker.save();
  }

  /**
   * Handle listing goals
   */
  async handleListGoals() {
    const goals = this.knowledgeTracker.knowledgeBase.goals;

    if (goals.length === 0) {
      console.log('\n📋 No goals yet. Add one with /goal [title]\n');
      return;
    }

    console.log('\n📋 Your Goals:\n');
    goals.forEach((goal, index) => {
      const statusIcon = goal.status === 'completed' ? '✅' : '🎯';
      const progressBar = '█'.repeat(Math.floor(goal.progress / 10)) + '░'.repeat(10 - Math.floor(goal.progress / 10));
      console.log(`${index + 1}. ${statusIcon} ${goal.title}`);
      console.log(`   Progress: [${progressBar}] ${goal.progress}%`);
      console.log(`   Status: ${goal.status} | ID: ${goal.id}\n`);
    });
  }

  /**
   * Handle updating progress
   */
  async handleUpdateProgress(input) {
    const [goalId, progress] = input.split(' ');

    if (!goalId || !progress) {
      console.log('\n❌ Usage: /progress [goal-id] [progress-percentage]\n');
      return;
    }

    const progressNum = parseInt(progress, 10);

    if (isNaN(progressNum) || progressNum < 0 || progressNum > 100) {
      console.log('\n❌ Progress must be a number between 0 and 100\n');
      return;
    }

    const goal = this.knowledgeTracker.updateGoalProgress(goalId, progressNum);

    if (goal) {
      console.log(`\n✅ Updated "${goal.title}" to ${goal.progress}%\n`);
      await this.knowledgeTracker.save();
    } else {
      console.log(`\n❌ Goal not found: ${goalId}\n`);
    }
  }

  /**
   * Handle learning topic
   */
  async handleLearnTopic(input) {
    if (!input) {
      console.log('\n❌ Please provide a topic: /learn [topic]\n');
      return;
    }

    const topic = this.knowledgeTracker.trackTopicLearning(input, {
      duration: 0,
      content: 'CLI learning session',
      keyTakeaways: []
    });

    console.log(`\n📚 Learning session started for: "${topic.name}"`);
    console.log(`   Sessions: ${topic.sessions.length} | Mastery: ${topic.masteryLevel}%\n`);

    await this.knowledgeTracker.save();
  }

  /**
   * Handle listing topics
   */
  async handleListTopics() {
    const topics = Object.values(this.knowledgeTracker.knowledgeBase.topics);

    if (topics.length === 0) {
      console.log('\n📚 No learning topics yet. Start with /learn [topic]\n');
      return;
    }

    console.log('\n📚 Your Learning Topics:\n');
    topics.forEach((topic, index) => {
      const masteryBar = '█'.repeat(Math.floor(topic.masteryLevel / 10)) + '░'.repeat(10 - Math.floor(topic.masteryLevel / 10));
      console.log(`${index + 1}. ${topic.name}`);
      console.log(`   Mastery: [${masteryBar}] ${topic.masteryLevel}%`);
      console.log(`   Sessions: ${topic.sessions.length} | Last: ${new Date(topic.lastStudied).toLocaleDateString()}\n`);
    });
  }

  /**
   * Handle showing statistics
   */
  async handleShowStats() {
    const stats = this.knowledgeTracker.getStatistics();

    console.log('\n📊 Your Learning Statistics:\n');
    console.log(`Goals:`);
    console.log(`  Total: ${stats.totalGoals} | Active: ${stats.activeGoals} | Completed: ${stats.completedGoals}`);
    console.log(`  Average Progress: ${stats.averageGoalProgress}%\n`);

    console.log(`Learning:`);
    console.log(`  Topics Explored: ${stats.topicsExplored}`);
    console.log(`  Total Interactions: ${stats.totalInteractions}`);
    console.log(`  Insights Recorded: ${stats.totalInsights}\n`);

    if (stats.topTopics.length > 0) {
      console.log(`Top Topics:`);
      stats.topTopics.forEach((topic, index) => {
        console.log(`  ${index + 1}. ${topic.name} - ${topic.sessions} sessions (${topic.masteryLevel}% mastery)`);
      });
      console.log('');
    }
  }

  /**
   * Handle showing insights
   */
  async handleShowInsights() {
    const insights = this.knowledgeTracker.knowledgeBase.insights;

    if (insights.length === 0) {
      console.log('\n💡 No insights recorded yet.\n');
      return;
    }

    console.log('\n💡 Your Recent Insights:\n');
    insights.slice(-5).reverse().forEach((insight, index) => {
      console.log(`${index + 1}. ${insight.content}`);
      console.log(`   Category: ${insight.category} | ${new Date(insight.timestamp).toLocaleDateString()}\n`);
    });
  }

  /**
   * Handle recommendations
   */
  async handleRecommendations() {
    const recommendations = this.knowledgeTracker.getRecommendations();

    if (recommendations.length === 0) {
      console.log('\n✨ No recommendations at this time. Keep learning!\n');
      return;
    }

    console.log('\n✨ Recommendations for You:\n');
    recommendations.forEach((rec, index) => {
      const icon = rec.priority === 'high' ? '🔴' : rec.priority === 'medium' ? '🟡' : '🟢';
      console.log(`${index + 1}. ${icon} ${rec.content}`);
      console.log(`   Type: ${rec.type} | Priority: ${rec.priority}\n`);
    });
  }

  /**
   * Handle memory statistics
   */
  async handleMemoryStats() {
    const stats = this.memoryManager.getStatistics();

    console.log('\n🧠 Memory Statistics:\n');
    console.log(`Total Memories: ${stats.totalMemories}`);
    console.log(`  Short-term: ${stats.shortTermCount}`);
    console.log(`  Long-term: ${stats.longTermCount}`);
    console.log(`  Semantic: ${stats.semanticCount}`);
    console.log(`  Episodic: ${stats.episodicCount}\n`);

    if (stats.strongestConcepts.length > 0) {
      console.log(`Strongest Concepts:`);
      stats.strongestConcepts.forEach((concept, index) => {
        console.log(`  ${index + 1}. ${concept.concept} (strength: ${concept.strength.toFixed(2)})`);
      });
      console.log('');
    }
  }

  /**
   * Handle showing history
   */
  async handleShowHistory() {
    const history = this.aiEngine.getHistory();

    if (history.length === 0) {
      console.log('\n💬 No conversation history yet.\n');
      return;
    }

    console.log('\n💬 Conversation History:\n');
    history.slice(-10).forEach((msg, index) => {
      const icon = msg.role === 'user' ? '👤' : '🤖';
      const time = new Date(msg.timestamp).toLocaleTimeString();
      console.log(`${icon} [${time}] ${msg.content.substring(0, 80)}${msg.content.length > 80 ? '...' : ''}`);
    });
    console.log('');
  }

  /**
   * Handle export
   */
  async handleExport() {
    const data = {
      knowledge: this.knowledgeTracker.export(),
      conversation: this.aiEngine.exportConversation(),
      memory: {
        statistics: this.memoryManager.getStatistics(),
        recentContext: this.memoryManager.getRecentContext()
      },
      exportedAt: new Date().toISOString()
    };

    console.log('\n📦 Data Export:\n');
    console.log(JSON.stringify(data, null, 2));
    console.log('\n✅ Data exported successfully\n');
  }

  /**
   * Handle quit
   */
  handleQuit() {
    console.log('\n👋 Saving your progress...');

    Promise.all([
      this.knowledgeTracker.save(),
      this.memoryManager.save()
    ]).then(() => {
      console.log('✅ Progress saved! Keep growing! 🚀\n');
      this.isRunning = false;
      this.rl.close();
      process.exit(0);
    }).catch(error => {
      console.log('⚠️  Error saving data:', error.message);
      this.isRunning = false;
      this.rl.close();
      process.exit(1);
    });
  }
}

// Run CLI if executed directly
const cli = new AssistantCLI();
cli.start().catch(error => {
  console.error('Error starting CLI:', error);
  process.exit(1);
});

export default AssistantCLI;
