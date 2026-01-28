import { v4 as uuidv4 } from 'uuid';

/**
 * Core AI Engine for handling conversations and context management
 */
class AIEngine {
  constructor(config = {}) {
    this.config = {
      model: config.model || 'gpt-4-turbo-preview',
      maxTokens: config.maxTokens || 2000,
      temperature: config.temperature || 0.7,
      maxContextLength: config.maxContextLength || 10,
      ...config
    };

    this.conversationHistory = [];
    this.systemPrompt = this.buildSystemPrompt();
  }

  /**
   * Build the system prompt for the AI assistant
   */
  buildSystemPrompt() {
    return `You are a Self-Improvement AI Assistant designed to help users with:
1. Self-assistance: Providing helpful, actionable advice and solutions
2. Self-knowledge improvement: Helping users learn, grow, and understand themselves better
3. Learning tracking: Remembering user preferences, goals, and progress
4. Adaptive responses: Tailoring answers based on user's knowledge level and history

Your approach:
- Ask clarifying questions when needed
- Provide structured, actionable advice
- Track user's learning journey and reference past interactions
- Suggest relevant resources and exercises
- Encourage reflection and self-discovery
- Break down complex topics into digestible parts
- Celebrate progress and milestones

Always be supportive, educational, and focused on the user's growth.`;
  }

  /**
   * Add a message to conversation history
   */
  addToHistory(role, content, metadata = {}) {
    const message = {
      id: uuidv4(),
      role,
      content,
      timestamp: new Date().toISOString(),
      metadata
    };

    this.conversationHistory.push(message);

    // Trim history if it exceeds max length
    if (this.conversationHistory.length > this.config.maxContextLength * 2) {
      this.conversationHistory = this.conversationHistory.slice(-this.config.maxContextLength * 2);
    }

    return message;
  }

  /**
   * Get conversation context for API call
   */
  getConversationContext() {
    return [
      { role: 'system', content: this.systemPrompt },
      ...this.conversationHistory.map(msg => ({
        role: msg.role,
        content: msg.content
      }))
    ];
  }

  /**
   * Process a user message (mock implementation - replace with actual AI API)
   */
  async processMessage(userMessage, context = {}) {
    // Add user message to history
    this.addToHistory('user', userMessage, context);

    // Mock AI response (replace with actual OpenAI API call)
    const response = await this.generateResponse(userMessage, context);

    // Add assistant response to history
    this.addToHistory('assistant', response.content, response.metadata);

    return response;
  }

  /**
   * Generate AI response (mock - replace with actual API integration)
   */
  async generateResponse(userMessage, context) {
    // This is a mock implementation
    // In production, this would call OpenAI API or other AI service

    const mockResponses = {
      greeting: "Hello! I'm your Self-Improvement AI Assistant. I'm here to help you learn, grow, and achieve your goals. What would you like to work on today?",
      goal: "Setting goals is crucial for growth. Let's break this down into SMART goals (Specific, Measurable, Achievable, Relevant, Time-bound). What specific area would you like to improve?",
      learning: "Learning is a journey! I'll help you track your progress and adapt the content to your pace. What topic interests you most?",
      reflection: "Reflection is key to self-knowledge. Let's explore what you've learned recently. What insights have you gained?",
      default: "I understand you're working on self-improvement. Could you tell me more about what you'd like to achieve or learn? I can help you create a structured plan, track progress, or explore new topics."
    };

    // Simple keyword matching (replace with actual AI logic)
    const lowerMessage = userMessage.toLowerCase();
    let responseContent = mockResponses.default;

    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      responseContent = mockResponses.greeting;
    } else if (lowerMessage.includes('goal') || lowerMessage.includes('achieve')) {
      responseContent = mockResponses.goal;
    } else if (lowerMessage.includes('learn') || lowerMessage.includes('study') || lowerMessage.includes('understand')) {
      responseContent = mockResponses.learning;
    } else if (lowerMessage.includes('reflect') || lowerMessage.includes('think') || lowerMessage.includes('realize')) {
      responseContent = mockResponses.reflection;
    }

    return {
      content: responseContent,
      metadata: {
        model: this.config.model,
        tokensUsed: Math.floor(Math.random() * 500) + 100,
        confidence: 0.85
      }
    };
  }

  /**
   * Get conversation history
   */
  getHistory() {
    return this.conversationHistory;
  }

  /**
   * Clear conversation history
   */
  clearHistory() {
    this.conversationHistory = [];
  }

  /**
   * Export conversation for analysis
   */
  exportConversation() {
    return {
      config: this.config,
      history: this.conversationHistory,
      exportedAt: new Date().toISOString()
    };
  }

  /**
   * Import conversation history
   */
  importConversation(data) {
    if (data.history && Array.isArray(data.history)) {
      this.conversationHistory = data.history;
    }
  }
}

export default AIEngine;
