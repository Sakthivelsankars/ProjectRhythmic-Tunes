/**
 * Analytics and Insights Engine for self-improvement tracking
 */
class Analytics {
  constructor(knowledgeTracker, memoryManager) {
    this.knowledgeTracker = knowledgeTracker;
    this.memoryManager = memoryManager;
  }

  /**
   * Generate comprehensive learning insights
   */
  generateLearningInsights() {
    const insights = {
      timestamp: new Date().toISOString(),
      summary: {},
      trends: {},
      recommendations: [],
      achievements: [],
      areasForImprovement: []
    };

    // Overall summary
    const stats = this.knowledgeTracker.getStatistics();
    insights.summary = {
      totalGoals: stats.totalGoals,
      completedGoals: stats.completedGoals,
      completionRate: stats.totalGoals > 0
        ? Math.round((stats.completedGoals / stats.totalGoals) * 100)
        : 0,
      topicsExplored: stats.topicsExplored,
      totalInteractions: stats.totalInteractions,
      averageProgress: stats.averageGoalProgress
    };

    // Learning trends
    insights.trends = this.analyzeLearningTrends();

    // Goal insights
    insights.goalInsights = this.analyzeGoals();

    // Topic mastery
    insights.topicMastery = this.analyzeTopicMastery();

    // Engagement patterns
    insights.engagement = this.analyzeEngagement();

    // Generate recommendations
    insights.recommendations = this.generateRecommendations();

    // Identify achievements
    insights.achievements = this.identifyAchievements();

    // Areas for improvement
    insights.areasForImprovement = this.identifyImprovementAreas();

    return insights;
  }

  /**
   * Analyze learning trends over time
   */
  analyzeLearningTrends() {
    const interactions = this.knowledgeTracker.knowledgeBase.interactions;
    const now = Date.now();
    const dayInMs = 24 * 60 * 60 * 1000;

    const periods = {
      last7Days: interactions.filter(i =>
        now - new Date(i.timestamp).getTime() < 7 * dayInMs
      ).length,
      last30Days: interactions.filter(i =>
        now - new Date(i.timestamp).getTime() < 30 * dayInMs
      ).length,
      last90Days: interactions.filter(i =>
        now - new Date(i.timestamp).getTime() < 90 * dayInMs
      ).length
    };

    return {
      periods,
      averagePerDay: {
        last7Days: Math.round(periods.last7Days / 7),
        last30Days: Math.round(periods.last30Days / 30),
        last90Days: Math.round(periods.last90Days / 90)
      },
      trend: this.calculateTrend(periods)
    };
  }

  /**
   * Calculate trend direction
   */
  calculateTrend(periods) {
    const recent = periods.last7Days / 7;
    const previous = (periods.last30Days - periods.last7Days) / 23;

    if (previous === 0) return 'stable';

    const change = ((recent - previous) / previous) * 100;

    if (change > 20) return 'increasing';
    if (change < -20) return 'decreasing';
    return 'stable';
  }

  /**
   * Analyze goals
   */
  analyzeGoals() {
    const goals = this.knowledgeTracker.knowledgeBase.goals;

    const analysis = {
      total: goals.length,
      byStatus: {},
      byCategory: {},
      averageTimeToComplete: 0,
      stuckGoals: [],
      momentum: []
    };

    // Count by status and category
    goals.forEach(goal => {
      analysis.byStatus[goal.status] = (analysis.byStatus[goal.status] || 0) + 1;
      analysis.byCategory[goal.category] = (analysis.byCategory[goal.category] || 0) + 1;
    });

    // Find stuck goals (no progress in 30 days)
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    analysis.stuckGoals = goals.filter(goal =>
      goal.status === 'active' &&
      new Date(goal.updatedAt).getTime() < thirtyDaysAgo
    ).map(g => ({
      id: g.id,
      title: g.title,
      daysSinceUpdate: Math.floor((Date.now() - new Date(g.updatedAt).getTime()) / (24 * 60 * 60 * 1000))
    }));

    // Calculate momentum (goals with recent progress)
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    analysis.momentum = goals.filter(goal =>
      goal.status === 'active' &&
      new Date(goal.updatedAt).getTime() > sevenDaysAgo
    ).map(g => ({
      id: g.id,
      title: g.title,
      progress: g.progress
    }));

    return analysis;
  }

  /**
   * Analyze topic mastery
   */
  analyzeTopicMastery() {
    const topics = Object.values(this.knowledgeTracker.knowledgeBase.topics);

    const analysis = {
      total: topics.length,
      byMasteryLevel: {
        beginner: 0,    // 0-30%
        intermediate: 0, // 31-70%
        advanced: 0      // 71-100%
      },
      topPerformers: [],
      needsAttention: [],
      averageMastery: 0
    };

    if (topics.length === 0) return analysis;

    topics.forEach(topic => {
      if (topic.masteryLevel <= 30) analysis.byMasteryLevel.beginner++;
      else if (topic.masteryLevel <= 70) analysis.byMasteryLevel.intermediate++;
      else analysis.byMasteryLevel.advanced++;
    });

    // Calculate average mastery
    analysis.averageMastery = Math.round(
      topics.reduce((sum, t) => sum + t.masteryLevel, 0) / topics.length
    );

    // Top performers
    analysis.topPerformers = topics
      .sort((a, b) => b.masteryLevel - a.masteryLevel)
      .slice(0, 3)
      .map(t => ({
        name: t.name,
        mastery: t.masteryLevel,
        sessions: t.sessions.length
      }));

    // Needs attention
    analysis.needsAttention = topics
      .filter(t => t.masteryLevel < 50)
      .sort((a, b) => a.masteryLevel - b.masteryLevel)
      .slice(0, 3)
      .map(t => ({
        name: t.name,
        mastery: t.masteryLevel,
        sessions: t.sessions.length
      }));

    return analysis;
  }

  /**
   * Analyze engagement patterns
   */
  analyzeEngagement() {
    const interactions = this.knowledgeTracker.knowledgeBase.interactions;

    if (interactions.length === 0) {
      return {
        totalInteractions: 0,
        byType: {},
        hourlyDistribution: [],
        dailyDistribution: [],
        streaks: { current: 0, longest: 0 }
      };
    }

    const analysis = {
      totalInteractions: interactions.length,
      byType: {},
      hourlyDistribution: new Array(24).fill(0),
      dailyDistribution: new Array(7).fill(0),
      streaks: this.calculateStreaks(interactions)
    };

    // Count by type
    interactions.forEach(interaction => {
      analysis.byType[interaction.type] = (analysis.byType[interaction.type] || 0) + 1;

      // Hour distribution
      const hour = new Date(interaction.timestamp).getHours();
      analysis.hourlyDistribution[hour]++;

      // Day distribution
      const day = new Date(interaction.timestamp).getDay();
      analysis.dailyDistribution[day]++;
    });

    // Find peak hours
    const peakHour = analysis.hourlyDistribution.indexOf(Math.max(...analysis.hourlyDistribution));
    analysis.peakHour = `${peakHour}:00-${peakHour + 1}:00`;

    // Find most active day
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const peakDay = analysis.dailyDistribution.indexOf(Math.max(...analysis.dailyDistribution));
    analysis.mostActiveDay = days[peakDay];

    return analysis;
  }

  /**
   * Calculate activity streaks
   */
  calculateStreaks(interactions) {
    if (interactions.length === 0) {
      return { current: 0, longest: 0 };
    }

    const dates = interactions
      .map(i => new Date(i.timestamp).toDateString())
      .filter((date, index, self) => self.indexOf(date) === index)
      .sort((a, b) => new Date(a) - new Date(b));

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 1;

    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();

    // Calculate longest streak
    for (let i = 1; i < dates.length; i++) {
      const prevDate = new Date(dates[i - 1]);
      const currDate = new Date(dates[i]);
      const diffDays = Math.floor((currDate - prevDate) / (24 * 60 * 60 * 1000));

      if (diffDays === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);

    // Calculate current streak
    if (dates[dates.length - 1] === today || dates[dates.length - 1] === yesterday) {
      currentStreak = 1;
      for (let i = dates.length - 2; i >= 0; i--) {
        const prevDate = new Date(dates[i]);
        const nextDate = new Date(dates[i + 1]);
        const diffDays = Math.floor((nextDate - prevDate) / (24 * 60 * 60 * 1000));

        if (diffDays === 1) {
          currentStreak++;
        } else {
          break;
        }
      }
    }

    return { current: currentStreak, longest: longestStreak };
  }

  /**
   * Generate personalized recommendations
   */
  generateRecommendations() {
    const recommendations = [];
    const goalAnalysis = this.analyzeGoals();
    const topicAnalysis = this.analyzeTopicMastery();
    const engagement = this.analyzeEngagement();

    // Stuck goals
    if (goalAnalysis.stuckGoals.length > 0) {
      recommendations.push({
        type: 'goal_attention',
        priority: 'high',
        message: `You have ${goalAnalysis.stuckGoals.length} goal(s) without recent progress. Consider reviewing: ${goalAnalysis.stuckGoals[0].title}`,
        action: 'Review and update goals'
      });
    }

    // Low mastery topics
    if (topicAnalysis.needsAttention.length > 0) {
      recommendations.push({
        type: 'topic_review',
        priority: 'medium',
        message: `Continue practicing "${topicAnalysis.needsAttention[0].name}" to improve mastery (${topicAnalysis.needsAttention[0].mastery}%)`,
        action: 'Schedule practice session'
      });
    }

    // Streak maintenance
    if (engagement.streaks.current > 0) {
      recommendations.push({
        type: 'streak_maintenance',
        priority: 'medium',
        message: `Keep your ${engagement.streaks.current}-day streak going! Come back tomorrow.`,
        action: 'Maintain daily practice'
      });
    }

    // Diverse learning
    if (topicAnalysis.total > 0 && topicAnalysis.total < 3) {
      recommendations.push({
        type: 'learning_diversity',
        priority: 'low',
        message: 'Consider exploring new topics to broaden your knowledge',
        action: 'Start a new topic'
      });
    }

    return recommendations;
  }

  /**
   * Identify achievements
   */
  identifyAchievements() {
    const achievements = [];
    const stats = this.knowledgeTracker.getStatistics();
    const engagement = this.analyzeEngagement();
    const topicAnalysis = this.analyzeTopicMastery();

    // First goal completed
    if (stats.completedGoals > 0) {
      achievements.push({
        title: 'Goal Achiever',
        description: `Completed ${stats.completedGoals} goal(s)`,
        icon: '🎯'
      });
    }

    // Streak achievements
    if (engagement.streaks.longest >= 7) {
      achievements.push({
        title: 'Week Warrior',
        description: `Maintained a ${engagement.streaks.longest}-day learning streak`,
        icon: '🔥'
      });
    }

    // Topic mastery
    if (topicAnalysis.topPerformers.length > 0 && topicAnalysis.topPerformers[0].mastery >= 70) {
      achievements.push({
        title: 'Subject Master',
        description: `Achieved ${topicAnalysis.topPerformers[0].mastery}% mastery in ${topicAnalysis.topPerformers[0].name}`,
        icon: '🎓'
      });
    }

    // Active learner
    if (stats.totalInteractions >= 50) {
      achievements.push({
        title: 'Active Learner',
        description: `Completed ${stats.totalInteractions} learning interactions`,
        icon: '📚'
      });
    }

    return achievements;
  }

  /**
   * Identify areas for improvement
   */
  identifyImprovementAreas() {
    const areas = [];
    const goalAnalysis = this.analyzeGoals();
    const topicAnalysis = this.analyzeTopicMastery();
    const engagement = this.analyzeEngagement();
    const trends = this.analyzeLearningTrends();

    // Low completion rate
    const completionRate = goalAnalysis.total > 0
      ? (goalAnalysis.byStatus.completed || 0) / goalAnalysis.total
      : 0;

    if (completionRate < 0.3 && goalAnalysis.total >= 3) {
      areas.push({
        area: 'Goal Completion',
        issue: 'Many goals are not being completed',
        suggestion: 'Break down large goals into smaller, achievable milestones'
      });
    }

    // Low engagement
    if (engagement.streaks.current === 0 && engagement.totalInteractions > 10) {
      areas.push({
        area: 'Consistency',
        issue: 'No recent activity streak',
        suggestion: 'Set a daily reminder to maintain regular learning'
      });
    }

    // Decreasing trend
    if (trends.trend === 'decreasing') {
      areas.push({
        area: 'Engagement',
        issue: 'Learning activity is decreasing',
        suggestion: 'Try new topics or formats to reignite interest'
      });
    }

    // Low average mastery
    if (topicAnalysis.averageMastery < 40 && topicAnalysis.total >= 3) {
      areas.push({
        area: 'Topic Mastery',
        issue: 'Average mastery is below 40%',
        suggestion: 'Focus on fewer topics to achieve deeper understanding'
      });
    }

    return areas;
  }

  /**
   * Generate progress report
   */
  generateProgressReport(period = 'week') {
    const insights = this.generateLearningInsights();

    return {
      period,
      generatedAt: new Date().toISOString(),
      summary: insights.summary,
      highlights: [
        ...insights.achievements.slice(0, 3),
        ...insights.recommendations.slice(0, 2)
      ],
      details: {
        goals: insights.goalInsights,
        topics: insights.topicMastery,
        engagement: insights.engagement,
        trends: insights.trends
      },
      nextSteps: insights.recommendations,
      areasForImprovement: insights.areasForImprovement
    };
  }
}

export default Analytics;
