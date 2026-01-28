import React, { useState } from 'react';
import './GoalSetting.css';

const GoalSetting = ({ userData, setUserData }) => {
  const [newGoal, setNewGoal] = useState({
    title: '',
    description: '',
    category: 'Personal',
    priority: 'Medium',
    deadline: '',
    milestones: [],
    status: 'Not Started'
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [milestoneInput, setMilestoneInput] = useState('');

  const categories = ['Personal', 'Career', 'Health', 'Financial', 'Learning', 'Relationships'];
  const priorities = ['Low', 'Medium', 'High', 'Critical'];
  const statuses = ['Not Started', 'In Progress', 'On Hold', 'Completed'];

  const handleAddGoal = () => {
    if (!newGoal.title.trim()) return;

    const goalWithId = {
      ...newGoal,
      id: Date.now(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      progress: 0
    };

    setUserData({
      ...userData,
      goals: [...userData.goals, goalWithId]
    });

    setNewGoal({
      title: '',
      description: '',
      category: 'Personal',
      priority: 'Medium',
      deadline: '',
      milestones: [],
      status: 'Not Started'
    });
    setShowAddForm(false);
  };

  const addMilestone = () => {
    if (!milestoneInput.trim()) return;
    setNewGoal({
      ...newGoal,
      milestones: [...newGoal.milestones, { text: milestoneInput, completed: false }]
    });
    setMilestoneInput('');
  };

  const removeMilestone = (index) => {
    const updatedMilestones = newGoal.milestones.filter((_, i) => i !== index);
    setNewGoal({ ...newGoal, milestones: updatedMilestones });
  };

  const updateGoalStatus = (id, status) => {
    const updatedGoals = userData.goals.map(goal =>
      goal.id === id
        ? { ...goal, status, updatedAt: new Date().toISOString() }
        : goal
    );
    setUserData({ ...userData, goals: updatedGoals });
  };

  const toggleMilestone = (goalId, milestoneIndex) => {
    const updatedGoals = userData.goals.map(goal => {
      if (goal.id === goalId) {
        const updatedMilestones = goal.milestones.map((m, i) =>
          i === milestoneIndex ? { ...m, completed: !m.completed } : m
        );
        const completedCount = updatedMilestones.filter(m => m.completed).length;
        const progress = updatedMilestones.length > 0
          ? Math.round((completedCount / updatedMilestones.length) * 100)
          : 0;
        return {
          ...goal,
          milestones: updatedMilestones,
          progress,
          updatedAt: new Date().toISOString()
        };
      }
      return goal;
    });
    setUserData({ ...userData, goals: updatedGoals });
  };

  const deleteGoal = (id) => {
    const updatedGoals = userData.goals.filter(goal => goal.id !== id);
    setUserData({ ...userData, goals: updatedGoals });
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical': return '#dc3545';
      case 'High': return '#fd7e14';
      case 'Medium': return '#ffc107';
      case 'Low': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed': return 'badge-success';
      case 'In Progress': return 'badge-info';
      case 'On Hold': return 'badge-warning';
      default: return 'badge-danger';
    }
  };

  const getDaysRemaining = (deadline) => {
    if (!deadline) return null;
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="goal-setting">
      <div className="card">
        <div className="header-section">
          <h2>🎯 Goal Setting & Tracking</h2>
          <button className="btn" onClick={() => setShowAddForm(!showAddForm)}>
            {showAddForm ? 'Cancel' : '+ Add New Goal'}
          </button>
        </div>

        {showAddForm && (
          <div className="add-form">
            <div className="input-group">
              <label>Goal Title *</label>
              <input
                type="text"
                value={newGoal.title}
                onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                placeholder="e.g., Learn Python Programming"
              />
            </div>

            <div className="input-group">
              <label>Description</label>
              <textarea
                value={newGoal.description}
                onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                placeholder="Describe your goal in detail..."
              />
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Category</label>
                <select
                  value={newGoal.category}
                  onChange={(e) => setNewGoal({ ...newGoal, category: e.target.value })}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label>Priority</label>
                <select
                  value={newGoal.priority}
                  onChange={(e) => setNewGoal({ ...newGoal, priority: e.target.value })}
                >
                  {priorities.map(priority => (
                    <option key={priority} value={priority}>{priority}</option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label>Deadline</label>
                <input
                  type="date"
                  value={newGoal.deadline}
                  onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                />
              </div>
            </div>

            <div className="input-group">
              <label>Milestones</label>
              <div className="milestone-input">
                <input
                  type="text"
                  value={milestoneInput}
                  onChange={(e) => setMilestoneInput(e.target.value)}
                  placeholder="Add a milestone..."
                  onKeyPress={(e) => e.key === 'Enter' && addMilestone()}
                />
                <button type="button" className="btn-small" onClick={addMilestone}>
                  Add
                </button>
              </div>
              {newGoal.milestones.length > 0 && (
                <ul className="milestone-list">
                  {newGoal.milestones.map((milestone, index) => (
                    <li key={index}>
                      {milestone.text}
                      <button onClick={() => removeMilestone(index)}>✕</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button className="btn" onClick={handleAddGoal}>
              Create Goal
            </button>
          </div>
        )}
      </div>

      {userData.goals.length > 0 && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <h3>{userData.goals.length}</h3>
              <p>Total Goals</p>
            </div>
            <div className="stat-card">
              <h3>{userData.goals.filter(g => g.status === 'In Progress').length}</h3>
              <p>In Progress</p>
            </div>
            <div className="stat-card">
              <h3>{userData.goals.filter(g => g.status === 'Completed').length}</h3>
              <p>Completed</p>
            </div>
          </div>

          <div className="goals-list">
            {userData.goals.map(goal => {
              const daysRemaining = getDaysRemaining(goal.deadline);
              return (
                <div key={goal.id} className="goal-item card">
                  <div className="goal-header">
                    <div>
                      <h3>{goal.title}</h3>
                      <div className="badges">
                        <span className="badge badge-info">{goal.category}</span>
                        <span
                          className="badge"
                          style={{ backgroundColor: getPriorityColor(goal.priority), color: 'white' }}
                        >
                          {goal.priority} Priority
                        </span>
                        <span className={`badge ${getStatusBadge(goal.status)}`}>
                          {goal.status}
                        </span>
                      </div>
                    </div>
                    <button className="btn-delete" onClick={() => deleteGoal(goal.id)}>
                      🗑️
                    </button>
                  </div>

                  {goal.description && (
                    <p className="goal-description">{goal.description}</p>
                  )}

                  {goal.deadline && (
                    <div className="deadline-section">
                      <strong>Deadline:</strong> {new Date(goal.deadline).toLocaleDateString()}
                      {daysRemaining !== null && (
                        <span className={`days-remaining ${daysRemaining < 7 ? 'urgent' : ''}`}>
                          {daysRemaining > 0
                            ? `${daysRemaining} days remaining`
                            : daysRemaining === 0
                            ? 'Due today!'
                            : `${Math.abs(daysRemaining)} days overdue`}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="progress-section">
                    <div className="progress-header">
                      <span>Progress: {goal.progress}%</span>
                      <select
                        value={goal.status}
                        onChange={(e) => updateGoalStatus(goal.id, e.target.value)}
                        className="status-select"
                      >
                        {statuses.map(status => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                  </div>

                  {goal.milestones && goal.milestones.length > 0 && (
                    <div className="milestones-section">
                      <strong>Milestones:</strong>
                      <ul>
                        {goal.milestones.map((milestone, index) => (
                          <li key={index} className={milestone.completed ? 'completed' : ''}>
                            <label>
                              <input
                                type="checkbox"
                                checked={milestone.completed}
                                onChange={() => toggleMilestone(goal.id, index)}
                              />
                              <span>{milestone.text}</span>
                            </label>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="meta-info">
                    Created: {new Date(goal.createdAt).toLocaleDateString()} | 
                    Last updated: {new Date(goal.updatedAt).toLocaleDateString()}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {userData.goals.length === 0 && !showAddForm && (
        <div className="card empty-state">
          <h3>🎯 Set Your First Goal</h3>
          <p>Start your journey to success by setting clear, actionable goals!</p>
          <button className="btn" onClick={() => setShowAddForm(true)}>
            + Create Your First Goal
          </button>
        </div>
      )}
    </div>
  );
};

export default GoalSetting;
