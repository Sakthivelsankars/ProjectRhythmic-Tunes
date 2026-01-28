# 🎯 Usage Examples

Practical examples for using the Self-Improvement AI Assistant.

## Quick Examples

### 1. Simple Chat Session

```javascript
import SelfImprovementAssistant from './src/index.js';

const assistant = new SelfImprovementAssistant('myuser');
await assistant.initialize();

// Chat
const response = await assistant.chat('Help me learn Python');
console.log(response.content);

// Save when done
await assistant.save();
```

### 2. Goal Management

```javascript
import SelfImprovementAssistant from './src/index.js';

const assistant = new SelfImprovementAssistant('myuser');
await assistant.initialize();

// Add a goal
const goal = assistant.addGoal({
  title: 'Complete Node.js Course',
  description: 'Finish the advanced Node.js course on Udemy',
  category: 'programming',
  targetDate: '2026-03-31',
  milestones: [
    'Complete modules 1-5',
    'Build REST API project',
    'Complete final project'
  ]
});

console.log('Goal created:', goal.id);

// Update progress
assistant.knowledgeTracker.updateGoalProgress(goal.id, 25, 'Completed first 5 modules');

// List all goals
const goals = assistant.knowledgeTracker.knowledgeBase.goals;
goals.forEach(g => {
  console.log(`${g.title}: ${g.progress}%`);
});

await assistant.save();
```

### 3. Learning Session

```javascript
import SelfImprovementAssistant from './src/index.js';

const assistant = new SelfImprovementAssistant('myuser');
await assistant.initialize();

// Start learning session
const topic = assistant.learnTopic('Express.js', {
  duration: 90, // minutes
  content: 'Learned about middleware, routing, and error handling',
  keyTakeaways: [
    'Middleware functions have access to req, res, next',
    'Error handling middleware has 4 parameters',
    'Router helps organize routes'
  ],
  difficulty: 'medium'
});

console.log(`Mastery level: ${topic.masteryLevel}%`);
console.log(`Total sessions: ${topic.sessions.length}`);

// Add related insight
assistant.addInsight({
  content: 'Middleware order matters - error handlers must come last',
  category: 'programming',
  relatedTopics: ['Express.js', 'Node.js']
});

await assistant.save();
```

### 4. Daily Check-in Routine

```javascript
import SelfImprovementAssistant from './src/index.js';

async function dailyCheckIn(userId) {
  const assistant = new SelfImprovementAssistant(userId);
  await assistant.initialize();

  // Get recommendations
  const recommendations = assistant.getRecommendations();

  console.log('📋 Daily Check-in\n');
  console.log('Today\'s Recommendations:');
  recommendations.forEach((rec, i) => {
    console.log(`${i + 1}. [${rec.priority}] ${rec.content}`);
  });

  // Show stats
  const stats = assistant.getStatistics();
  console.log('\n📊 Your Progress:');
  console.log(`Active Goals: ${stats.knowledge.activeGoals}`);
  console.log(`Topics Explored: ${stats.knowledge.topicsExplored}`);
  console.log(`Average Progress: ${stats.knowledge.averageProgress}%`);

  // Chat for motivation
  const response = await assistant.chat('Give me motivation for today');
  console.log(`\n💪 ${response.content}`);

  await assistant.save();
}

// Run daily
await dailyCheckIn('myuser');
```

### 5. Progress Report

```javascript
import SelfImprovementAssistant from './src/index.js';

async function weeklyReport(userId) {
  const assistant = new SelfImprovementAssistant(userId);
  await assistant.initialize();

  const report = assistant.generateProgressReport('week');

  console.log('📈 Weekly Progress Report\n');
  console.log(`Period: ${report.period}`);
  console.log(`Generated: ${new Date(report.generatedAt).toLocaleString()}\n`);

  console.log('Summary:');
  console.log(`- Total Goals: ${report.summary.totalGoals}`);
  console.log(`- Completed: ${report.summary.completedGoals}`);
  console.log(`- Completion Rate: ${report.summary.completionRate}%`);
  console.log(`- Topics Explored: ${report.summary.topicsExplored}`);
  console.log(`- Average Progress: ${report.summary.averageProgress}%\n`);

  console.log('Highlights:');
  report.highlights.forEach((highlight, i) => {
    if (highlight.title) {
      console.log(`${i + 1}. ${highlight.icon} ${highlight.title}`);
      console.log(`   ${highlight.description}`);
    } else {
      console.log(`${i + 1}. ${highlight.content || highlight.message}`);
    }
  });

  if (report.areasForImprovement.length > 0) {
    console.log('\n🎯 Areas for Improvement:');
    report.areasForImprovement.forEach((area, i) => {
      console.log(`${i + 1}. ${area.area}: ${area.issue}`);
      console.log(`   Suggestion: ${area.suggestion}`);
    });
  }
}

// Run weekly (e.g., every Sunday)
await weeklyReport('myuser');
```

## Advanced Examples

### 6. Custom Learning Path

```javascript
import SelfImprovementAssistant from './src/index.js';

class LearningPath {
  constructor(userId, pathName) {
    this.assistant = new SelfImprovementAssistant(userId);
    this.pathName = pathName;
    this.topics = [];
  }

  async initialize() {
    await this.assistant.initialize();
  }

  addTopic(name, prerequisites = []) {
    this.topics.push({ name, prerequisites, completed: false });
  }

  async startTopic(topicName) {
    const topic = this.topics.find(t => t.name === topicName);

    if (!topic) {
      throw new Error('Topic not found');
    }

    // Check prerequisites
    const unmetPrereqs = topic.prerequisites.filter(prereq => {
      const prereqTopic = this.topics.find(t => t.name === prereq);
      return prereqTopic && !prereqTopic.completed;
    });

    if (unmetPrereqs.length > 0) {
      console.log(`⚠️  Prerequisites needed: ${unmetPrereqs.join(', ')}`);
      return false;
    }

    console.log(`📚 Starting topic: ${topicName}`);
    return true;
  }

  async completeTopic(topicName, sessionData) {
    const topic = this.topics.find(t => t.name === topicName);

    if (topic) {
      topic.completed = true;
      await this.assistant.learnTopic(topicName, sessionData);

      // Add to vector store for search
      this.assistant.vectorStore.addDocument({
        content: `${topicName}: ${sessionData.content}`,
        metadata: {
          topic: topicName,
          path: this.pathName,
          completedAt: new Date().toISOString()
        }
      });

      console.log(`✅ Completed: ${topicName}`);
    }

    await this.assistant.save();
  }

  getNextTopics() {
    return this.topics.filter(topic => {
      if (topic.completed) return false;

      const prereqsMet = topic.prerequisites.every(prereq => {
        const prereqTopic = this.topics.find(t => t.name === prereq);
        return !prereqTopic || prereqTopic.completed;
      });

      return prereqsMet;
    });
  }

  getProgress() {
    const completed = this.topics.filter(t => t.completed).length;
    const total = this.topics.length;
    return {
      completed,
      total,
      percentage: Math.round((completed / total) * 100)
    };
  }
}

// Usage
const path = new LearningPath('myuser', 'Full-Stack JavaScript');
await path.initialize();

// Define learning path
path.addTopic('JavaScript Basics');
path.addTopic('ES6 Features', ['JavaScript Basics']);
path.addTopic('Async JavaScript', ['ES6 Features']);
path.addTopic('Node.js Fundamentals', ['Async JavaScript']);
path.addTopic('Express.js', ['Node.js Fundamentals']);
path.addTopic('React Basics', ['ES6 Features']);
path.addTopic('Full-Stack Project', ['Express.js', 'React Basics']);

// Complete topics in order
await path.startTopic('JavaScript Basics');
await path.completeTopic('JavaScript Basics', {
  duration: 120,
  content: 'Variables, functions, loops, conditionals',
  keyTakeaways: ['Variables with let/const', 'Functions are first-class']
});

// Get next available topics
const nextTopics = path.getNextTopics();
console.log('Next available topics:', nextTopics.map(t => t.name));

// Track progress
const progress = path.getProgress();
console.log(`Progress: ${progress.completed}/${progress.total} (${progress.percentage}%)`);
```

### 7. Spaced Repetition System

```javascript
import SelfImprovementAssistant from './src/index.js';

class SpacedRepetition {
  constructor(userId) {
    this.assistant = new SelfImprovementAssistant(userId);
    this.cards = [];
  }

  async initialize() {
    await this.assistant.initialize();
  }

  addCard(front, back, tags = []) {
    const card = {
      id: Date.now().toString(),
      front,
      back,
      tags,
      interval: 1, // days
      nextReview: new Date(),
      easeFactor: 2.5,
      reviews: 0
    };

    this.cards.push(card);

    // Add to vector store for search
    this.assistant.vectorStore.addDocument({
      id: card.id,
      content: `${front} ${back}`,
      metadata: { type: 'flashcard', tags }
    });

    return card;
  }

  getDueCards() {
    const now = new Date();
    return this.cards.filter(card => card.nextReview <= now);
  }

  async reviewCard(cardId, quality) {
    // quality: 0-5 (0 = didn't remember, 5 = perfect)
    const card = this.cards.find(c => c.id === cardId);

    if (!card) return;

    card.reviews++;

    if (quality < 3) {
      // Reset interval if quality is poor
      card.interval = 1;
    } else {
      // Update interval based on quality
      card.easeFactor = Math.max(1.3, card.easeFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
      card.interval = Math.round(card.interval * card.easeFactor);
    }

    // Schedule next review
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + card.interval);
    card.nextReview = nextDate;

    // Track in memory
    this.assistant.memoryManager.addEpisodicMemory({
      type: 'flashcard_review',
      description: `Reviewed: ${card.front}`,
      context: { cardId, quality, interval: card.interval },
      outcome: quality >= 3 ? 'success' : 'needs_review',
      significance: quality < 3 ? 'high' : 'medium'
    });

    await this.assistant.save();
  }

  async studySession() {
    const dueCards = this.getDueCards();

    if (dueCards.length === 0) {
      console.log('No cards due for review!');
      return;
    }

    console.log(`\n📚 Study Session: ${dueCards.length} cards due\n`);

    for (const card of dueCards) {
      console.log(`Q: ${card.front}`);
      // In real app, wait for user input
      // const userAnswer = await getUserInput();
      console.log(`A: ${card.back}\n`);

      // Simulate quality rating
      const quality = Math.floor(Math.random() * 3) + 3; // 3-5
      await this.reviewCard(card.id, quality);

      console.log(`Next review in ${card.interval} day(s)\n`);
    }

    await this.assistant.save();
  }
}

// Usage
const srs = new SpacedRepetition('myuser');
await srs.initialize();

// Add flashcards
srs.addCard(
  'What is a closure in JavaScript?',
  'A closure is a function that has access to variables in its outer scope',
  ['javascript', 'concepts']
);

srs.addCard(
  'What does "this" refer to in an arrow function?',
  'Arrow functions inherit "this" from their enclosing scope',
  ['javascript', 'arrow-functions']
);

// Study due cards
await srs.studySession();
```

### 8. Study Group / Collaboration

```javascript
import SelfImprovementAssistant from './src/index.js';

class StudyGroup {
  constructor(groupName) {
    this.groupName = groupName;
    this.members = new Map();
  }

  async addMember(userId) {
    const assistant = new SelfImprovementAssistant(userId);
    await assistant.initialize();
    this.members.set(userId, assistant);
  }

  async setGroupGoal(goalData) {
    // Add the same goal to all members
    for (const [userId, assistant] of this.members) {
      assistant.addGoal({
        ...goalData,
        category: 'group'
      });
      await assistant.save();
    }
  }

  async getGroupProgress() {
    const progress = [];

    for (const [userId, assistant] of this.members) {
      const stats = assistant.getStatistics();
      progress.push({
        userId,
        goals: stats.knowledge.totalGoals,
        completed: stats.knowledge.completedGoals,
        averageProgress: stats.knowledge.averageProgress,
        topics: stats.knowledge.topicsExplored
      });
    }

    return progress;
  }

  async generateGroupReport() {
    const progress = await this.getGroupProgress();

    console.log(`\n👥 Study Group: ${this.groupName}\n`);
    console.log(`Members: ${this.members.size}\n`);

    console.log('Individual Progress:');
    progress.forEach(p => {
      console.log(`- ${p.userId}:`);
      console.log(`  Goals: ${p.completed}/${p.goals} (${p.averageProgress}%)`);
      console.log(`  Topics: ${p.topics}`);
    });

    // Group statistics
    const totalGoals = progress.reduce((sum, p) => sum + p.goals, 0);
    const totalCompleted = progress.reduce((sum, p) => sum + p.completed, 0);
    const avgProgress = Math.round(
      progress.reduce((sum, p) => sum + p.averageProgress, 0) / progress.length
    );

    console.log('\nGroup Statistics:');
    console.log(`Total Goals: ${totalGoals}`);
    console.log(`Completed: ${totalCompleted}`);
    console.log(`Average Progress: ${avgProgress}%`);
  }

  async shareResource(fromUserId, content, tags) {
    // Share a resource with all members
    for (const [userId, assistant] of this.members) {
      if (userId === fromUserId) continue;

      assistant.vectorStore.addDocument({
        content,
        metadata: {
          type: 'shared_resource',
          from: fromUserId,
          sharedAt: new Date().toISOString(),
          tags
        }
      });

      await assistant.save();
    }
  }
}

// Usage
const group = new StudyGroup('Web Development Study Group');
await group.addMember('alice');
await group.addMember('bob');
await group.addMember('charlie');

// Set group goal
await group.setGroupGoal({
  title: 'Complete React Course Together',
  description: 'Finish React course and build group project',
  targetDate: '2026-04-30'
});

// Share resource
await group.shareResource(
  'alice',
  'Great article on React Hooks: https://example.com/react-hooks',
  ['react', 'hooks', 'tutorial']
);

// Generate report
await group.generateGroupReport();
```

## API Integration Examples

### 9. REST API Client

```javascript
class AssistantAPIClient {
  constructor(baseURL = 'http://localhost:3000') {
    this.baseURL = baseURL;
  }

  async chat(userId, message) {
    const response = await fetch(`${this.baseURL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, message })
    });
    return response.json();
  }

  async addGoal(userId, goal) {
    const response = await fetch(`${this.baseURL}/api/goals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, goal })
    });
    return response.json();
  }

  async getGoals(userId) {
    const response = await fetch(`${this.baseURL}/api/goals/${userId}`);
    return response.json();
  }

  async updateGoal(userId, goalId, progress, notes = '') {
    const response = await fetch(`${this.baseURL}/api/goals/${userId}/${goalId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ progress, notes })
    });
    return response.json();
  }

  async trackLearning(userId, topicName, data) {
    const response = await fetch(`${this.baseURL}/api/topics`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, topicName, data })
    });
    return response.json();
  }

  async getStats(userId) {
    const response = await fetch(`${this.baseURL}/api/stats/${userId}`);
    return response.json();
  }

  async getRecommendations(userId) {
    const response = await fetch(`${this.baseURL}/api/recommendations/${userId}`);
    return response.json();
  }
}

// Usage
const client = new AssistantAPIClient();

// Chat
const chatResponse = await client.chat('user123', 'Help me with JavaScript');
console.log(chatResponse.response);

// Add goal
const { goal } = await client.addGoal('user123', {
  title: 'Learn TypeScript',
  description: 'Master TypeScript basics',
  category: 'programming'
});

// Update progress
await client.updateGoal('user123', goal.id, 50, 'Halfway through');

// Get statistics
const stats = await client.getStats('user123');
console.log('Completion rate:', stats.knowledge.completionRate);
```

## Running the Examples

Save any example to a file (e.g., `my-example.js`) and run:

```bash
node my-example.js
```

Or use them in your own applications by importing and adapting the code.
