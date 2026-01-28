import express from 'express';
import cors from 'cors';
import AIEngine from './core/AIEngine.js';
import KnowledgeTracker from './core/KnowledgeTracker.js';
import MemoryManager from './core/MemoryManager.js';

/**
 * REST API Server for Self-Improvement AI Assistant
 */
class AssistantServer {
  constructor(port = 3000) {
    this.app = express();
    this.port = port;
    this.sessions = new Map();

    this.setupMiddleware();
    this.setupRoutes();
  }

  /**
   * Setup Express middleware
   */
  setupMiddleware() {
    this.app.use(cors());
    this.app.use(express.json());

    // Request logging
    this.app.use((req, res, next) => {
      console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
      next();
    });
  }

  /**
   * Get or create session for user
   */
  getSession(userId) {
    if (!this.sessions.has(userId)) {
      const session = {
        aiEngine: new AIEngine(),
        knowledgeTracker: new KnowledgeTracker(userId, './data'),
        memoryManager: new MemoryManager('./data/memory'),
        initialized: false
      };
      this.sessions.set(userId, session);
    }
    return this.sessions.get(userId);
  }

  /**
   * Initialize session
   */
  async initializeSession(userId) {
    const session = this.getSession(userId);
    if (!session.initialized) {
      await session.knowledgeTracker.initialize();
      await session.memoryManager.initialize();
      session.initialized = true;
    }
    return session;
  }

  /**
   * Setup API routes
   */
  setupRoutes() {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        activeSessions: this.sessions.size
      });
    });

    // Chat endpoint
    this.app.post('/api/chat', async (req, res) => {
      try {
        const { userId, message } = req.body;

        if (!userId || !message) {
          return res.status(400).json({
            error: 'userId and message are required'
          });
        }

        const session = await this.initializeSession(userId);

        // Add to memory
        session.memoryManager.addShortTermMemory({
          type: 'user_message',
          content: message
        });

        // Get context
        const knowledgeContext = session.knowledgeTracker.getContextSummary();
        const memoryContext = session.memoryManager.getRecentContext();

        // Process message
        const response = await session.aiEngine.processMessage(message, {
          knowledge: knowledgeContext,
          memory: memoryContext
        });

        // Add response to memory
        session.memoryManager.addShortTermMemory({
          type: 'assistant_message',
          content: response.content
        });

        // Record interaction
        session.knowledgeTracker.recordInteraction('api_conversation', {
          userMessage: message,
          assistantResponse: response.content
        });

        // Save
        await session.knowledgeTracker.save();
        await session.memoryManager.save();

        res.json({
          response: response.content,
          metadata: response.metadata
        });
      } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ error: error.message });
      }
    });

    // Goals endpoints
    this.app.post('/api/goals', async (req, res) => {
      try {
        const { userId, goal } = req.body;

        if (!userId || !goal || !goal.title) {
          return res.status(400).json({
            error: 'userId and goal.title are required'
          });
        }

        const session = await this.initializeSession(userId);
        const newGoal = session.knowledgeTracker.addGoal(goal);
        await session.knowledgeTracker.save();

        res.json({ goal: newGoal });
      } catch (error) {
        console.error('Add goal error:', error);
        res.status(500).json({ error: error.message });
      }
    });

    this.app.get('/api/goals/:userId', async (req, res) => {
      try {
        const { userId } = req.params;
        const session = await this.initializeSession(userId);

        res.json({
          goals: session.knowledgeTracker.knowledgeBase.goals
        });
      } catch (error) {
        console.error('Get goals error:', error);
        res.status(500).json({ error: error.message });
      }
    });

    this.app.put('/api/goals/:userId/:goalId', async (req, res) => {
      try {
        const { userId, goalId } = req.params;
        const { progress, notes } = req.body;

        if (progress === undefined) {
          return res.status(400).json({
            error: 'progress is required'
          });
        }

        const session = await this.initializeSession(userId);
        const goal = session.knowledgeTracker.updateGoalProgress(goalId, progress, notes);

        if (!goal) {
          return res.status(404).json({ error: 'Goal not found' });
        }

        await session.knowledgeTracker.save();

        res.json({ goal });
      } catch (error) {
        console.error('Update goal error:', error);
        res.status(500).json({ error: error.message });
      }
    });

    // Learning topics endpoints
    this.app.post('/api/topics', async (req, res) => {
      try {
        const { userId, topicName, data } = req.body;

        if (!userId || !topicName) {
          return res.status(400).json({
            error: 'userId and topicName are required'
          });
        }

        const session = await this.initializeSession(userId);
        const topic = session.knowledgeTracker.trackTopicLearning(topicName, data || {});
        await session.knowledgeTracker.save();

        res.json({ topic });
      } catch (error) {
        console.error('Track topic error:', error);
        res.status(500).json({ error: error.message });
      }
    });

    this.app.get('/api/topics/:userId', async (req, res) => {
      try {
        const { userId } = req.params;
        const session = await this.initializeSession(userId);

        res.json({
          topics: session.knowledgeTracker.knowledgeBase.topics
        });
      } catch (error) {
        console.error('Get topics error:', error);
        res.status(500).json({ error: error.message });
      }
    });

    // Insights endpoints
    this.app.post('/api/insights', async (req, res) => {
      try {
        const { userId, insight } = req.body;

        if (!userId || !insight || !insight.content) {
          return res.status(400).json({
            error: 'userId and insight.content are required'
          });
        }

        const session = await this.initializeSession(userId);
        const newInsight = session.knowledgeTracker.addInsight(insight);
        await session.knowledgeTracker.save();

        res.json({ insight: newInsight });
      } catch (error) {
        console.error('Add insight error:', error);
        res.status(500).json({ error: error.message });
      }
    });

    this.app.get('/api/insights/:userId', async (req, res) => {
      try {
        const { userId } = req.params;
        const session = await this.initializeSession(userId);

        res.json({
          insights: session.knowledgeTracker.knowledgeBase.insights
        });
      } catch (error) {
        console.error('Get insights error:', error);
        res.status(500).json({ error: error.message });
      }
    });

    // Statistics endpoint
    this.app.get('/api/stats/:userId', async (req, res) => {
      try {
        const { userId } = req.params;
        const session = await this.initializeSession(userId);

        const stats = session.knowledgeTracker.getStatistics();
        const memoryStats = session.memoryManager.getStatistics();

        res.json({
          knowledge: stats,
          memory: memoryStats
        });
      } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ error: error.message });
      }
    });

    // Recommendations endpoint
    this.app.get('/api/recommendations/:userId', async (req, res) => {
      try {
        const { userId } = req.params;
        const session = await this.initializeSession(userId);

        const recommendations = session.knowledgeTracker.getRecommendations();

        res.json({ recommendations });
      } catch (error) {
        console.error('Get recommendations error:', error);
        res.status(500).json({ error: error.message });
      }
    });

    // Context summary endpoint
    this.app.get('/api/context/:userId', async (req, res) => {
      try {
        const { userId } = req.params;
        const session = await this.initializeSession(userId);

        const knowledgeContext = session.knowledgeTracker.getContextSummary();
        const memoryContext = session.memoryManager.getRecentContext();

        res.json({
          knowledge: knowledgeContext,
          memory: memoryContext
        });
      } catch (error) {
        console.error('Get context error:', error);
        res.status(500).json({ error: error.message });
      }
    });

    // History endpoint
    this.app.get('/api/history/:userId', async (req, res) => {
      try {
        const { userId } = req.params;
        const session = await this.initializeSession(userId);

        res.json({
          history: session.aiEngine.getHistory()
        });
      } catch (error) {
        console.error('Get history error:', error);
        res.status(500).json({ error: error.message });
      }
    });

    // Export endpoint
    this.app.get('/api/export/:userId', async (req, res) => {
      try {
        const { userId } = req.params;
        const session = await this.initializeSession(userId);

        const data = {
          knowledge: session.knowledgeTracker.export(),
          conversation: session.aiEngine.exportConversation(),
          memory: {
            statistics: session.memoryManager.getStatistics(),
            recentContext: session.memoryManager.getRecentContext()
          },
          exportedAt: new Date().toISOString()
        };

        res.json(data);
      } catch (error) {
        console.error('Export error:', error);
        res.status(500).json({ error: error.message });
      }
    });

    // 404 handler
    this.app.use((req, res) => {
      res.status(404).json({
        error: 'Endpoint not found',
        path: req.path
      });
    });
  }

  /**
   * Start the server
   */
  start() {
    this.app.listen(this.port, () => {
      console.log('\n╔════════════════════════════════════════════════════════════╗');
      console.log('║                                                            ║');
      console.log('║        🧠 Self-Improvement AI Assistant API 🚀            ║');
      console.log('║                                                            ║');
      console.log(`║        Server running on http://localhost:${this.port}         ║`);
      console.log('║                                                            ║');
      console.log('╚════════════════════════════════════════════════════════════╝\n');
      console.log('API Endpoints:');
      console.log('  POST   /api/chat');
      console.log('  GET    /api/goals/:userId');
      console.log('  POST   /api/goals');
      console.log('  PUT    /api/goals/:userId/:goalId');
      console.log('  GET    /api/topics/:userId');
      console.log('  POST   /api/topics');
      console.log('  GET    /api/insights/:userId');
      console.log('  POST   /api/insights');
      console.log('  GET    /api/stats/:userId');
      console.log('  GET    /api/recommendations/:userId');
      console.log('  GET    /api/context/:userId');
      console.log('  GET    /api/history/:userId');
      console.log('  GET    /api/export/:userId');
      console.log('  GET    /health\n');
    });
  }
}

// Start server if executed directly
const port = process.env.PORT || 3000;
const server = new AssistantServer(port);
server.start();

export default AssistantServer;
