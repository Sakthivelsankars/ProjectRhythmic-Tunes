# 🧠 Self-Improvement AI Assistant

A comprehensive AI-powered assistant designed to help users with self-assistance and self-knowledge improvement. Track your learning journey, set and achieve goals, gain insights, and grow continuously with intelligent recommendations and analytics.

## ✨ Features

### Core Capabilities

- **🤖 AI-Powered Conversations**: Natural language interactions with context-aware responses
- **🎯 Goal Tracking**: Set, monitor, and achieve personal and professional goals
- **📚 Learning Management**: Track topics, sessions, and mastery levels
- **🧠 Multi-Layer Memory System**:
  - Short-term memory for recent context
  - Long-term memory for persistent knowledge
  - Semantic memory for concepts and relationships
  - Episodic memory for specific events
- **💡 Insight Recording**: Capture and organize reflections and learnings
- **📊 Analytics & Insights**: Comprehensive learning analytics with trends and patterns
- **✨ Smart Recommendations**: Personalized suggestions based on your progress
- **🔍 Vector Search**: Semantic search through your knowledge base

### Interfaces

1. **Interactive CLI**: Command-line interface with rich commands
2. **REST API**: Full-featured API server for integration
3. **Programmatic API**: JavaScript/Node.js library for custom applications

## 🚀 Quick Start

### Installation

```bash
cd ai-assistant
npm install
```

### Setup

1. Copy the environment template:
```bash
cp .env.example .env
```

2. Edit `.env` and add your configuration:
```env
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4-turbo-preview
PORT=3000
```

### Run Demo

```bash
npm start
```

### Run CLI

```bash
npm run cli
```

### Run API Server

```bash
npm run server
```

## 📖 Usage

### CLI Commands

The interactive CLI provides these commands:

```
/help          - Show help message
/goal [title]  - Add a new goal
/goals         - List all goals
/progress [id] - Update goal progress
/learn [topic] - Start learning session
/topics        - List all learning topics
/stats         - Show learning statistics
/insights      - Show recent insights
/recommend     - Get recommendations
/memory        - Show memory statistics
/history       - Show conversation history
/export        - Export your data
/clear         - Clear screen
/quit          - Exit assistant
```

### API Endpoints

#### Chat
```bash
POST /api/chat
{
  "userId": "user123",
  "message": "Help me learn JavaScript"
}
```

#### Goals
```bash
# Get all goals
GET /api/goals/:userId

# Add a goal
POST /api/goals
{
  "userId": "user123",
  "goal": {
    "title": "Learn Python",
    "description": "Master Python programming",
    "category": "programming"
  }
}

# Update goal progress
PUT /api/goals/:userId/:goalId
{
  "progress": 50,
  "notes": "Completed modules 1-5"
}
```

#### Topics
```bash
# Get all topics
GET /api/topics/:userId

# Track learning
POST /api/topics
{
  "userId": "user123",
  "topicName": "JavaScript",
  "data": {
    "duration": 60,
    "content": "Studied async/await",
    "keyTakeaways": ["Promises", "Error handling"]
  }
}
```

#### Analytics
```bash
# Get statistics
GET /api/stats/:userId

# Get recommendations
GET /api/recommendations/:userId

# Get context summary
GET /api/context/:userId

# Export data
GET /api/export/:userId
```

### Programmatic Usage

```javascript
import SelfImprovementAssistant from './src/index.js';

// Create assistant instance
const assistant = new SelfImprovementAssistant('user123');
await assistant.initialize();

// Chat with assistant
const response = await assistant.chat('What should I learn today?');
console.log(response.content);

// Add a goal
const goal = assistant.addGoal({
  title: 'Master React',
  description: 'Learn React framework',
  category: 'programming'
});

// Track learning
const topic = assistant.learnTopic('React', {
  duration: 90,
  content: 'Learned about hooks',
  keyTakeaways: ['useState', 'useEffect', 'useContext']
});

// Get recommendations
const recommendations = assistant.getRecommendations();

// Generate insights
const insights = assistant.generateInsightsReport();

// Save data
await assistant.save();
```

## 🏗️ Architecture

### Core Components

#### 1. AIEngine (`src/core/AIEngine.js`)
- Manages AI conversations
- Maintains conversation context
- Handles message processing
- Exports/imports conversation history

#### 2. KnowledgeTracker (`src/core/KnowledgeTracker.js`)
- Tracks goals and progress
- Manages learning topics
- Records insights and reflections
- Provides statistics and recommendations
- Persistent storage

#### 3. MemoryManager (`src/core/MemoryManager.js`)
- Multi-layer memory system
- Short-term and long-term memory
- Semantic and episodic memory
- Memory consolidation and forgetting
- Context retrieval

#### 4. VectorStore (`src/utils/VectorStore.js`)
- Semantic search capabilities
- Document embeddings
- Similarity search
- Knowledge base indexing

#### 5. Analytics (`src/utils/Analytics.js`)
- Learning trend analysis
- Goal and topic insights
- Engagement tracking
- Achievement identification
- Progress reports

## 📊 Data Structure

### Goals
```javascript
{
  id: "uuid",
  title: "Goal title",
  description: "Description",
  category: "personal/professional/learning",
  progress: 0-100,
  status: "active/completed/paused",
  milestones: ["milestone1", "milestone2"],
  createdAt: "ISO date",
  updatedAt: "ISO date"
}
```

### Topics
```javascript
{
  name: "Topic name",
  startedAt: "ISO date",
  lastStudied: "ISO date",
  sessions: [{
    id: "uuid",
    timestamp: "ISO date",
    duration: 60,
    content: "Session content",
    keyTakeaways: ["takeaway1"],
    difficulty: "easy/medium/hard"
  }],
  masteryLevel: 0-100,
  resources: [],
  notes: []
}
```

### Memory Types

1. **Short-term Memory**: Recent interactions (last 50)
2. **Long-term Memory**: Important facts and knowledge
3. **Semantic Memory**: Concepts and their relationships
4. **Episodic Memory**: Specific events and experiences

## 🎯 Use Cases

### Personal Development
- Track self-improvement goals
- Monitor learning progress
- Record insights and reflections
- Get personalized recommendations

### Learning & Education
- Manage study topics
- Track mastery levels
- Review learning patterns
- Optimize study habits

### Professional Growth
- Career goal tracking
- Skill development monitoring
- Knowledge management
- Progress documentation

### Habit Formation
- Daily engagement tracking
- Streak monitoring
- Consistency insights
- Motivation through achievements

## 🔧 Configuration

### Environment Variables

```env
# OpenAI API (for AI features)
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4-turbo-preview

# Server Settings
PORT=3000
HOST=localhost

# Assistant Settings
ASSISTANT_NAME=SelfImproveAI
MAX_CONTEXT_LENGTH=10
LEARNING_RATE=0.1
```

### Customization

You can customize the AI system prompt in `src/core/AIEngine.js`:

```javascript
buildSystemPrompt() {
  return `Your custom system prompt here...`;
}
```

## 📈 Analytics Features

### Learning Trends
- Activity over time (7, 30, 90 days)
- Engagement patterns
- Peak learning times
- Day-of-week analysis

### Goal Analysis
- Completion rates
- Progress tracking
- Stuck goals identification
- Momentum calculation

### Topic Mastery
- Mastery level distribution
- Top performing topics
- Topics needing attention
- Average mastery

### Engagement Metrics
- Interaction counts
- Activity streaks
- Hourly/daily patterns
- Consistency tracking

### Recommendations
- Based on your activity patterns
- Personalized to your goals
- Context-aware suggestions
- Priority-ranked

### Achievements
- Milestone tracking
- Streak achievements
- Mastery achievements
- Engagement badges

## 🛠️ Development

### Project Structure

```
ai-assistant/
├── src/
│   ├── core/
│   │   ├── AIEngine.js          # AI conversation engine
│   │   ├── KnowledgeTracker.js  # Goal & learning tracking
│   │   └── MemoryManager.js     # Memory management
│   ├── utils/
│   │   ├── VectorStore.js       # Semantic search
│   │   └── Analytics.js         # Analytics & insights
│   ├── index.js                 # Main entry point
│   ├── cli.js                   # CLI interface
│   └── server.js                # API server
├── data/                        # Data storage
├── package.json
├── .env.example
└── README.md
```

### Adding Features

1. **Custom AI Models**: Modify `AIEngine.generateResponse()` to integrate with different AI services
2. **Additional Analytics**: Extend `Analytics` class with new metrics
3. **New Memory Types**: Add custom memory layers in `MemoryManager`
4. **Enhanced Search**: Improve `VectorStore` with actual embeddings API

## 🔐 Privacy & Data

- All data stored locally in `./data` directory
- No data sent to external services (except AI API)
- Export/import functionality for data portability
- User controls all data storage and retention

## 🤝 Integration

### With AI Services

Replace the mock AI implementation with real services:

```javascript
// In AIEngine.js
async generateResponse(userMessage, context) {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const response = await openai.chat.completions.create({
    model: this.config.model,
    messages: this.getConversationContext(),
    temperature: this.config.temperature
  });

  return {
    content: response.choices[0].message.content,
    metadata: { /* ... */ }
  };
}
```

### With Databases

Store data in databases instead of files:

```javascript
// Replace file storage with database calls
async save() {
  await database.collection('knowledge').updateOne(
    { userId: this.userId },
    { $set: this.knowledgeBase },
    { upsert: true }
  );
}
```

## 📝 Examples

See `src/index.js` for a complete usage example with all features demonstrated.

## 🚧 Roadmap

- [ ] Real OpenAI API integration
- [ ] Web UI interface
- [ ] Mobile app
- [ ] Cloud storage options
- [ ] Collaborative learning features
- [ ] Advanced visualization
- [ ] Gamification elements
- [ ] Integration with note-taking apps
- [ ] Calendar integration
- [ ] Spaced repetition system

## 📄 License

MIT License - Feel free to use and modify for your needs.

## 🙏 Acknowledgments

Built with Node.js, Express, and modern JavaScript features.

---

**Start your self-improvement journey today!** 🚀

Run `npm run cli` to begin or check out the demo with `npm start`.
