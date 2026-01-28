import { v4 as uuidv4 } from 'uuid';
import fs from 'fs/promises';
import path from 'path';

/**
 * Knowledge Tracker for managing user's learning progress and self-knowledge
 */
class KnowledgeTracker {
  constructor(userId = 'default', storagePath = './data') {
    this.userId = userId;
    this.storagePath = storagePath;
    this.knowledgeBase = {
      userId,
      profile: {
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        preferences: {},
        learningStyle: null
      },
      goals: [],
      topics: {},
      interactions: [],
      progress: {},
      insights: []
    };
  }

  /**
   * Initialize storage and load existing data
   */
  async initialize() {
    try {
      await fs.mkdir(this.storagePath, { recursive: true });
      await this.load();
    } catch (error) {
      console.log('Initializing new knowledge base');
    }
  }

  /**
   * Track a new goal
   */
  addGoal(goal) {
    const goalEntry = {
      id: uuidv4(),
      title: goal.title,
      description: goal.description,
      category: goal.category || 'general',
      targetDate: goal.targetDate,
      status: 'active',
      progress: 0,
      milestones: goal.milestones || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.knowledgeBase.goals.push(goalEntry);
    this.knowledgeBase.profile.lastUpdated = new Date().toISOString();

    return goalEntry;
  }

  /**
   * Update goal progress
   */
  updateGoalProgress(goalId, progress, notes = '') {
    const goal = this.knowledgeBase.goals.find(g => g.id === goalId);

    if (goal) {
      goal.progress = Math.min(100, Math.max(0, progress));
      goal.updatedAt = new Date().toISOString();

      if (progress >= 100) {
        goal.status = 'completed';
        goal.completedAt = new Date().toISOString();
      }

      // Add to progress tracking
      if (!this.knowledgeBase.progress[goalId]) {
        this.knowledgeBase.progress[goalId] = [];
      }

      this.knowledgeBase.progress[goalId].push({
        timestamp: new Date().toISOString(),
        progress,
        notes
      });

      this.knowledgeBase.profile.lastUpdated = new Date().toISOString();
    }

    return goal;
  }

  /**
   * Track learning on a specific topic
   */
  trackTopicLearning(topicName, data) {
    if (!this.knowledgeBase.topics[topicName]) {
      this.knowledgeBase.topics[topicName] = {
        name: topicName,
        startedAt: new Date().toISOString(),
        sessions: [],
        masteryLevel: 0,
        resources: [],
        notes: []
      };
    }

    const topic = this.knowledgeBase.topics[topicName];

    const session = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      duration: data.duration || 0,
      content: data.content || '',
      questionsAsked: data.questionsAsked || [],
      keyTakeaways: data.keyTakeaways || [],
      difficulty: data.difficulty || 'medium'
    };

    topic.sessions.push(session);
    topic.lastStudied = new Date().toISOString();

    // Update mastery level (simple algorithm)
    const totalSessions = topic.sessions.length;
    topic.masteryLevel = Math.min(100, totalSessions * 5);

    this.knowledgeBase.profile.lastUpdated = new Date().toISOString();

    return topic;
  }

  /**
   * Record an interaction
   */
  recordInteraction(interactionType, data) {
    const interaction = {
      id: uuidv4(),
      type: interactionType,
      timestamp: new Date().toISOString(),
      data
    };

    this.knowledgeBase.interactions.push(interaction);

    // Keep only recent 1000 interactions
    if (this.knowledgeBase.interactions.length > 1000) {
      this.knowledgeBase.interactions = this.knowledgeBase.interactions.slice(-1000);
    }

    return interaction;
  }

  /**
   * Add an insight or reflection
   */
  addInsight(insight) {
    const insightEntry = {
      id: uuidv4(),
      content: insight.content,
      category: insight.category || 'general',
      relatedTopics: insight.relatedTopics || [],
      relatedGoals: insight.relatedGoals || [],
      timestamp: new Date().toISOString(),
      sentiment: insight.sentiment || 'neutral'
    };

    this.knowledgeBase.insights.push(insightEntry);
    this.knowledgeBase.profile.lastUpdated = new Date().toISOString();

    return insightEntry;
  }

  /**
   * Update user preferences
   */
  updatePreferences(preferences) {
    this.knowledgeBase.profile.preferences = {
      ...this.knowledgeBase.profile.preferences,
      ...preferences
    };
    this.knowledgeBase.profile.lastUpdated = new Date().toISOString();
  }

  /**
   * Get learning statistics
   */
  getStatistics() {
    const stats = {
      totalGoals: this.knowledgeBase.goals.length,
      activeGoals: this.knowledgeBase.goals.filter(g => g.status === 'active').length,
      completedGoals: this.knowledgeBase.goals.filter(g => g.status === 'completed').length,
      topicsExplored: Object.keys(this.knowledgeBase.topics).length,
      totalInteractions: this.knowledgeBase.interactions.length,
      totalInsights: this.knowledgeBase.insights.length,
      averageGoalProgress: 0,
      topTopics: [],
      recentActivity: []
    };

    // Calculate average goal progress
    if (stats.totalGoals > 0) {
      const totalProgress = this.knowledgeBase.goals.reduce((sum, g) => sum + g.progress, 0);
      stats.averageGoalProgress = Math.round(totalProgress / stats.totalGoals);
    }

    // Get top topics by sessions
    stats.topTopics = Object.values(this.knowledgeBase.topics)
      .sort((a, b) => b.sessions.length - a.sessions.length)
      .slice(0, 5)
      .map(t => ({
        name: t.name,
        sessions: t.sessions.length,
        masteryLevel: t.masteryLevel
      }));

    // Get recent activity
    stats.recentActivity = this.knowledgeBase.interactions
      .slice(-10)
      .reverse()
      .map(i => ({
        type: i.type,
        timestamp: i.timestamp
      }));

    return stats;
  }

  /**
   * Get recommendations based on learning history
   */
  getRecommendations() {
    const recommendations = [];

    // Recommend topics with low mastery
    Object.values(this.knowledgeBase.topics).forEach(topic => {
      if (topic.masteryLevel < 50 && topic.sessions.length > 0) {
        recommendations.push({
          type: 'topic_review',
          content: `Continue learning about ${topic.name} (${topic.masteryLevel}% mastery)`,
          priority: 'medium'
        });
      }
    });

    // Recommend inactive goals
    this.knowledgeBase.goals
      .filter(g => g.status === 'active' && g.progress < 100)
      .forEach(goal => {
        const daysSinceUpdate = Math.floor(
          (Date.now() - new Date(goal.updatedAt).getTime()) / (1000 * 60 * 60 * 24)
        );

        if (daysSinceUpdate > 7) {
          recommendations.push({
            type: 'goal_reminder',
            content: `Haven't worked on "${goal.title}" in ${daysSinceUpdate} days`,
            priority: 'high'
          });
        }
      });

    // Recommend reflection if no recent insights
    if (this.knowledgeBase.insights.length === 0 ||
        (Date.now() - new Date(this.knowledgeBase.insights[this.knowledgeBase.insights.length - 1].timestamp).getTime()) > 7 * 24 * 60 * 60 * 1000) {
      recommendations.push({
        type: 'reflection',
        content: 'Take time to reflect on your recent learning and progress',
        priority: 'medium'
      });
    }

    return recommendations;
  }

  /**
   * Save knowledge base to file
   */
  async save() {
    try {
      const filePath = path.join(this.storagePath, `${this.userId}.json`);
      await fs.writeFile(filePath, JSON.stringify(this.knowledgeBase, null, 2));
      return true;
    } catch (error) {
      console.error('Error saving knowledge base:', error);
      return false;
    }
  }

  /**
   * Load knowledge base from file
   */
  async load() {
    try {
      const filePath = path.join(this.storagePath, `${this.userId}.json`);
      const data = await fs.readFile(filePath, 'utf-8');
      this.knowledgeBase = JSON.parse(data);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Export knowledge base for analysis
   */
  export() {
    return JSON.parse(JSON.stringify(this.knowledgeBase));
  }

  /**
   * Get full knowledge context for AI
   */
  getContextSummary() {
    const stats = this.getStatistics();
    const recommendations = this.getRecommendations();

    return {
      profile: this.knowledgeBase.profile,
      currentGoals: this.knowledgeBase.goals.filter(g => g.status === 'active'),
      recentTopics: Object.values(this.knowledgeBase.topics)
        .sort((a, b) => new Date(b.lastStudied || 0) - new Date(a.lastStudied || 0))
        .slice(0, 5),
      recentInsights: this.knowledgeBase.insights.slice(-5),
      statistics: stats,
      recommendations
    };
  }
}

export default KnowledgeTracker;
