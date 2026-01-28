import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import './Dashboard.css';

const Dashboard = ({ userData }) => {
  const COLORS = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe'];

  const getKnowledgeStats = () => {
    const total = userData.knowledgeAreas.length;
    const avgProgress = total > 0
      ? Math.round(userData.knowledgeAreas.reduce((sum, area) => sum + area.progress, 0) / total)
      : 0;
    const completed = userData.knowledgeAreas.filter(area => area.progress === 100).length;
    return { total, avgProgress, completed };
  };

  const getGoalStats = () => {
    const total = userData.goals.length;
    const completed = userData.goals.filter(goal => goal.status === 'Completed').length;
    const inProgress = userData.goals.filter(goal => goal.status === 'In Progress').length;
    const avgProgress = total > 0
      ? Math.round(userData.goals.reduce((sum, goal) => sum + goal.progress, 0) / total)
      : 0;
    return { total, completed, inProgress, avgProgress };
  };

  const getRecentActivity = () => {
    const activities = [];

    userData.knowledgeAreas.forEach(area => {
      activities.push({
        type: 'knowledge',
        title: area.name,
        date: area.lastUpdated,
        icon: '📚',
        description: `Updated progress to ${area.progress}%`
      });
    });

    userData.goals.forEach(goal => {
      activities.push({
        type: 'goal',
        title: goal.title,
        date: goal.updatedAt,
        icon: '🎯',
        description: `Status: ${goal.status}`
      });
    });

    userData.assessments.forEach(assessment => {
      const avgScore = Object.values(assessment.scores).reduce((a, b) => a + b, 0) / 
                       Object.values(assessment.scores).length;
      activities.push({
        type: 'assessment',
        title: 'Self-Assessment',
        date: assessment.timestamp,
        icon: '📊',
        description: `Average score: ${avgScore.toFixed(1)}/10`
      });
    });

    return activities
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);
  };

  const getCategoryDistribution = () => {
    const categories = {};
    userData.knowledgeAreas.forEach(area => {
      categories[area.category] = (categories[area.category] || 0) + 1;
    });
    userData.goals.forEach(goal => {
      categories[goal.category] = (categories[goal.category] || 0) + 1;
    });
    return Object.keys(categories).map(key => ({
      name: key,
      value: categories[key]
    }));
  };

  const getProgressTrend = () => {
    if (userData.assessments.length === 0) return [];
    
    return userData.assessments
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map(assessment => {
        const avgScore = Object.values(assessment.scores).reduce((a, b) => a + b, 0) / 
                         Object.values(assessment.scores).length;
        return {
          date: new Date(assessment.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          score: parseFloat(avgScore.toFixed(1))
        };
      });
  };

  const getMotivationalQuote = () => {
    const quotes = [
      { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
      { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
      { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
      { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
      { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
      { text: "Everything you've ever wanted is on the other side of fear.", author: "George Addair" },
      { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
      { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
      { text: "The only impossible journey is the one you never begin.", author: "Tony Robbins" },
      { text: "Your limitation—it's only your imagination.", author: "Unknown" }
    ];
    return quotes[Math.floor(Math.random() * quotes.length)];
  };

  const knowledgeStats = getKnowledgeStats();
  const goalStats = getGoalStats();
  const recentActivity = getRecentActivity();
  const categoryData = getCategoryDistribution();
  const progressTrend = getProgressTrend();
  const quote = getMotivationalQuote();

  const totalItems = knowledgeStats.total + goalStats.total + userData.assessments.length;

  return (
    <div className="dashboard">
      <div className="welcome-card card">
        <h2>Welcome to Your Self-Improvement Dashboard! 🚀</h2>
        <p className="quote">"{quote.text}"</p>
        <p className="quote-author">— {quote.author}</p>
      </div>

      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <h3>{knowledgeStats.total}</h3>
          <p>Knowledge Areas</p>
          <div className="stat-detail">{knowledgeStats.avgProgress}% Avg Progress</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <h3>{goalStats.total}</h3>
          <p>Active Goals</p>
          <div className="stat-detail">{goalStats.completed} Completed</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <h3>{userData.assessments.length}</h3>
          <p>Assessments</p>
          <div className="stat-detail">Track Your Progress</div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">💬</div>
          <h3>{userData.conversations.length}</h3>
          <p>AI Conversations</p>
          <div className="stat-detail">Learning Together</div>
        </div>
      </div>

      {totalItems === 0 ? (
        <div className="card getting-started">
          <h3>🌟 Getting Started</h3>
          <p>Welcome to your AI Self-Improvement Assistant! Here's how to begin your journey:</p>
          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">1</div>
              <h4>Chat with AI</h4>
              <p>Ask questions about learning, goals, habits, and personal development</p>
            </div>
            <div className="step-card">
              <div className="step-number">2</div>
              <h4>Track Knowledge</h4>
              <p>Add areas you're learning and monitor your progress</p>
            </div>
            <div className="step-card">
              <div className="step-number">3</div>
              <h4>Set Goals</h4>
              <p>Define clear objectives with milestones and deadlines</p>
            </div>
            <div className="step-card">
              <div className="step-number">4</div>
              <h4>Self-Assess</h4>
              <p>Regularly evaluate different areas of your life</p>
            </div>
          </div>
        </div>
      ) : (
        <>
          {categoryData.length > 0 && (
            <div className="charts-section">
              <div className="card">
                <h3>📈 Category Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {progressTrend.length > 0 && (
                <div className="card">
                  <h3>📊 Assessment Progress Trend</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={progressTrend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[0, 10]} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="score" stroke="#667eea" strokeWidth={3} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {knowledgeStats.total > 0 && (
            <div className="card">
              <h3>📚 Knowledge Areas Overview</h3>
              <div className="knowledge-overview">
                {userData.knowledgeAreas.slice(0, 5).map(area => (
                  <div key={area.id} className="mini-progress-item">
                    <div className="mini-progress-header">
                      <span className="mini-title">{area.name}</span>
                      <span className="mini-percentage">{area.progress}%</span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${area.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {goalStats.total > 0 && (
            <div className="card">
              <h3>🎯 Goals Overview</h3>
              <div className="goals-overview">
                {userData.goals.slice(0, 5).map(goal => (
                  <div key={goal.id} className="mini-goal-item">
                    <div className="mini-goal-header">
                      <span className="mini-title">{goal.title}</span>
                      <span className={`badge badge-${
                        goal.status === 'Completed' ? 'success' :
                        goal.status === 'In Progress' ? 'info' :
                        goal.status === 'On Hold' ? 'warning' : 'danger'
                      }`}>
                        {goal.status}
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {recentActivity.length > 0 && (
            <div className="card">
              <h3>🕐 Recent Activity</h3>
              <div className="activity-list">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="activity-item">
                    <div className="activity-icon">{activity.icon}</div>
                    <div className="activity-content">
                      <div className="activity-title">{activity.title}</div>
                      <div className="activity-description">{activity.description}</div>
                    </div>
                    <div className="activity-time">
                      {new Date(activity.date).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <div className="card tips-card">
        <h3>💡 Daily Tips for Self-Improvement</h3>
        <ul className="tips-list">
          <li>Start your day with a clear intention and goal</li>
          <li>Practice gratitude - write down 3 things you're grateful for</li>
          <li>Take regular breaks to maintain focus and productivity</li>
          <li>Learn something new every day, even if it's small</li>
          <li>Reflect on your progress weekly and adjust your approach</li>
          <li>Celebrate small wins - they compound into big achievements</li>
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;
