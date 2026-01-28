import React, { useState, useRef, useEffect } from 'react';
import './ChatInterface.css';

const ChatInterface = ({ userData, setUserData }) => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I\'m your AI Self-Improvement Assistant. I\'m here to help you learn, grow, and achieve your goals. How can I assist you today?',
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateAIResponse = (userMessage) => {
    const lowerMessage = userMessage.toLowerCase();
    
    if (lowerMessage.includes('learn') || lowerMessage.includes('study')) {
      return `Great question about learning! Here are some evidence-based strategies:

1. **Spaced Repetition**: Review material at increasing intervals to strengthen memory
2. **Active Recall**: Test yourself regularly instead of passive reading
3. **Interleaving**: Mix different topics to improve retention
4. **Elaboration**: Connect new information to what you already know
5. **Practice Testing**: Regular quizzes improve long-term retention

Would you like me to help you create a study plan for a specific topic?`;
    }
    
    if (lowerMessage.includes('goal') || lowerMessage.includes('achieve')) {
      return `Setting and achieving goals is crucial for self-improvement! Here's a framework:

**SMART Goals Framework:**
- **S**pecific: Define exactly what you want to achieve
- **M**easurable: Set concrete criteria for tracking progress
- **A**chievable: Ensure the goal is realistic
- **R**elevant: Align with your values and long-term objectives
- **T**ime-bound: Set a deadline

**Action Steps:**
1. Break large goals into smaller milestones
2. Create daily/weekly action items
3. Track your progress regularly
4. Celebrate small wins
5. Adjust your approach based on results

Visit the Goals section to set up your personal goals!`;
    }
    
    if (lowerMessage.includes('motivation') || lowerMessage.includes('motivated')) {
      return `Staying motivated is a common challenge! Here are proven strategies:

1. **Find Your Why**: Connect tasks to your deeper purpose
2. **Start Small**: Use the 2-minute rule to overcome procrastination
3. **Create Accountability**: Share goals with others or use tracking tools
4. **Reward Progress**: Celebrate milestones, no matter how small
5. **Visualize Success**: Imagine achieving your goals regularly
6. **Build Habits**: Make desired behaviors automatic through consistency
7. **Manage Energy**: Work on important tasks when you're most alert

Remember: Motivation follows action, not the other way around!`;
    }
    
    if (lowerMessage.includes('habit') || lowerMessage.includes('routine')) {
      return `Building strong habits is key to lasting change! Here's how:

**Habit Formation Framework:**

1. **Cue**: Identify the trigger (time, location, emotion, etc.)
2. **Routine**: The behavior you want to establish
3. **Reward**: The benefit you get from the habit

**Strategies:**
- Start with tiny habits (2 minutes or less)
- Stack new habits onto existing ones
- Make it obvious (visual cues)
- Make it attractive (pair with something enjoyable)
- Make it easy (reduce friction)
- Make it satisfying (immediate rewards)

**Timeline:** It takes 21-66 days to form a habit, with an average of 66 days.

Track your habits in the Knowledge Tracker section!`;
    }
    
    if (lowerMessage.includes('focus') || lowerMessage.includes('concentrate') || lowerMessage.includes('distract')) {
      return `Improving focus is essential in our distraction-filled world:

**Deep Work Strategies:**

1. **Time Blocking**: Schedule focused work sessions
2. **Pomodoro Technique**: 25 min work + 5 min break cycles
3. **Environment Design**: Remove distractions from workspace
4. **Digital Minimalism**: Turn off notifications, use website blockers
5. **Single-Tasking**: Focus on one thing at a time
6. **Morning Routine**: Start with your most important task

**Cognitive Enhancement:**
- Get 7-9 hours of quality sleep
- Exercise regularly (boosts brain function)
- Practice meditation (improves attention span)
- Stay hydrated and eat brain-healthy foods

Try the Pomodoro technique today and see how it works for you!`;
    }
    
    if (lowerMessage.includes('stress') || lowerMessage.includes('anxiety') || lowerMessage.includes('overwhelm')) {
      return `Managing stress is crucial for well-being and productivity:

**Immediate Relief:**
- Deep breathing (4-7-8 technique)
- Progressive muscle relaxation
- Take a short walk
- Listen to calming music

**Long-term Strategies:**
1. **Mindfulness & Meditation**: 10-20 minutes daily
2. **Regular Exercise**: 30 minutes, 3-5 times per week
3. **Quality Sleep**: Maintain consistent sleep schedule
4. **Social Connection**: Talk to friends/family
5. **Time Management**: Prioritize and delegate tasks
6. **Journaling**: Write down thoughts and feelings
7. **Healthy Boundaries**: Learn to say no

**Professional Help:** If stress is overwhelming, consider speaking with a mental health professional.

Remember: Self-care isn't selfish, it's essential!`;
    }
    
    if (lowerMessage.includes('read') || lowerMessage.includes('book')) {
      return `Reading is one of the best investments in yourself! Here's how to read more effectively:

**Reading Strategies:**

1. **Active Reading**: Take notes, highlight, ask questions
2. **SQ3R Method**: Survey, Question, Read, Recite, Review
3. **Speed Reading**: Eliminate subvocalization, use a pointer
4. **Comprehension**: Summarize each chapter in your own words

**Building a Reading Habit:**
- Set a daily reading goal (pages or time)
- Read at the same time each day
- Always carry a book
- Join a book club for accountability
- Mix fiction and non-fiction

**Recommended Categories for Self-Improvement:**
- Psychology & Neuroscience
- Productivity & Time Management
- Philosophy & Critical Thinking
- Biographies of Successful People
- Skills Development

Track your reading progress in the Knowledge Tracker!`;
    }
    
    if (lowerMessage.includes('memory') || lowerMessage.includes('remember') || lowerMessage.includes('forget')) {
      return `Improving memory is a learnable skill! Here are proven techniques:

**Memory Enhancement Methods:**

1. **Method of Loci**: Associate information with physical locations
2. **Chunking**: Group information into meaningful units
3. **Mnemonics**: Create acronyms or rhymes
4. **Visualization**: Create vivid mental images
5. **Story Method**: Link facts into a narrative

**Lifestyle Factors:**
- Get adequate sleep (memory consolidation happens during sleep)
- Exercise regularly (increases brain-derived neurotrophic factor)
- Eat brain-healthy foods (omega-3s, antioxidants)
- Stay mentally active (learn new skills)
- Manage stress (cortisol impairs memory)
- Stay socially engaged

**Practice Tips:**
- Review information within 24 hours
- Use spaced repetition systems
- Teach others what you've learned
- Test yourself regularly

Your brain is like a muscle - the more you use these techniques, the stronger your memory becomes!`;
    }
    
    if (lowerMessage.includes('productivity') || lowerMessage.includes('productive')) {
      return `Boosting productivity is about working smarter, not harder:

**Core Principles:**

1. **Prioritization**: Use Eisenhower Matrix (Urgent/Important)
2. **Time Blocking**: Schedule specific tasks for specific times
3. **Batch Processing**: Group similar tasks together
4. **Energy Management**: Work on hard tasks during peak hours
5. **The 80/20 Rule**: Focus on the 20% that produces 80% of results

**Productivity Systems:**
- **GTD (Getting Things Done)**: Capture, clarify, organize, reflect, engage
- **Eat the Frog**: Do your hardest task first
- **Two-Minute Rule**: If it takes <2 min, do it now
- **Time Boxing**: Set strict time limits for tasks

**Tools & Techniques:**
- Use a task management system
- Minimize context switching
- Take regular breaks
- Eliminate or automate repetitive tasks
- Review and adjust weekly

Remember: Productivity isn't about being busy, it's about being effective!`;
    }
    
    if (lowerMessage.includes('confidence') || lowerMessage.includes('self-esteem')) {
      return `Building confidence is a journey of self-discovery and growth:

**Confidence-Building Strategies:**

1. **Competence**: Master skills through deliberate practice
2. **Self-Compassion**: Treat yourself with kindness
3. **Positive Self-Talk**: Challenge negative thoughts
4. **Body Language**: Stand tall, make eye contact
5. **Preparation**: Thorough preparation reduces anxiety
6. **Small Wins**: Celebrate every achievement
7. **Step Outside Comfort Zone**: Gradual exposure to challenges

**Mindset Shifts:**
- Focus on progress, not perfection
- View failures as learning opportunities
- Stop comparing yourself to others
- Acknowledge your strengths
- Set realistic expectations

**Daily Practices:**
- Morning affirmations
- Gratitude journaling
- Visualization exercises
- Physical exercise (boosts confidence)
- Help others (builds self-worth)

True confidence comes from self-acceptance and continuous growth!`;
    }
    
    if (lowerMessage.includes('help') || lowerMessage.includes('what can you')) {
      return `I'm here to support your self-improvement journey! I can help you with:

**Learning & Knowledge:**
- Study techniques and learning strategies
- Memory improvement methods
- Reading and comprehension tips
- Skill development guidance

**Goal Achievement:**
- Setting SMART goals
- Creating action plans
- Tracking progress
- Overcoming obstacles

**Personal Development:**
- Building confidence and self-esteem
- Developing positive habits
- Time management and productivity
- Stress management techniques

**Mental Well-being:**
- Motivation strategies
- Focus and concentration tips
- Mindfulness practices
- Work-life balance

**Features:**
- Track your knowledge areas
- Set and monitor goals
- Take self-assessments
- View your progress dashboard

Just ask me anything about self-improvement, and I'll provide evidence-based guidance!`;
    }

    return `Thank you for sharing that with me! I'm here to help you grow and improve. 

Based on what you've said, here are some thoughts:

Self-improvement is a continuous journey that requires patience, consistency, and self-compassion. Every small step you take matters, and progress isn't always linear.

Here are some general tips that might help:
- Set clear, achievable goals
- Break large tasks into smaller steps
- Track your progress regularly
- Celebrate small wins
- Learn from setbacks without harsh self-judgment
- Stay curious and open to new ideas

Would you like specific advice on:
- Learning strategies
- Goal setting
- Building habits
- Improving focus
- Managing stress
- Boosting productivity

Feel free to explore other sections of this app:
- **Knowledge Tracker**: Monitor your learning progress
- **Goals**: Set and track your objectives
- **Self-Assessment**: Evaluate your current state
- **Dashboard**: View your overall progress

What would you like to focus on?`;
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = {
      role: 'user',
      content: input,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const aiResponse = {
        role: 'assistant',
        content: generateAIResponse(input),
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);

      const updatedConversations = [...userData.conversations, userMessage, aiResponse];
      setUserData({
        ...userData,
        conversations: updatedConversations
      });
    }, 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: 'Chat cleared! How can I help you today?',
        timestamp: new Date().toISOString()
      }
    ]);
  };

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>AI Chat Assistant</h2>
        <button className="btn btn-secondary" onClick={clearChat}>Clear Chat</button>
      </div>

      <div className="messages-container">
        {messages.map((message, index) => (
          <div key={index} className={`message ${message.role}`}>
            <div className="message-avatar">
              {message.role === 'assistant' ? '🤖' : '👤'}
            </div>
            <div className="message-content">
              <div className="message-text">{message.content}</div>
              <div className="message-time">
                {new Date(message.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="message assistant">
            <div className="message-avatar">🤖</div>
            <div className="message-content">
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      <div className="input-container">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask me anything about self-improvement, learning, goals, habits..."
          rows="3"
        />
        <button className="btn" onClick={handleSend} disabled={!input.trim()}>
          Send 📤
        </button>
      </div>

      <div className="quick-prompts">
        <button onClick={() => setInput('How can I improve my learning?')}>
          💡 Learning Tips
        </button>
        <button onClick={() => setInput('Help me set better goals')}>
          🎯 Goal Setting
        </button>
        <button onClick={() => setInput('How do I build good habits?')}>
          ✅ Build Habits
        </button>
        <button onClick={() => setInput('I need help staying focused')}>
          🎯 Improve Focus
        </button>
      </div>
    </div>
  );
};

export default ChatInterface;
