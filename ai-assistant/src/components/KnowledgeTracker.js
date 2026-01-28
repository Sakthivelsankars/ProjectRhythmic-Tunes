import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import './KnowledgeTracker.css';

const KnowledgeTracker = ({ userData, setUserData }) => {
  const [newArea, setNewArea] = useState({
    name: '',
    category: 'Technical',
    level: 'Beginner',
    targetLevel: 'Advanced',
    progress: 0,
    notes: ''
  });

  const [showAddForm, setShowAddForm] = useState(false);

  const categories = ['Technical', 'Language', 'Business', 'Creative', 'Personal Development', 'Health & Fitness'];
  const levels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
  const COLORS = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe'];

  const handleAddArea = () => {
    if (!newArea.name.trim()) return;

    const areaWithId = {
      ...newArea,
      id: Date.now(),
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      milestones: []
    };

    setUserData({
      ...userData,
      knowledgeAreas: [...userData.knowledgeAreas, areaWithId]
    });

    setNewArea({
      name: '',
      category: 'Technical',
      level: 'Beginner',
      targetLevel: 'Advanced',
      progress: 0,
      notes: ''
    });
    setShowAddForm(false);
  };

  const updateProgress = (id, newProgress) => {
    const updatedAreas = userData.knowledgeAreas.map(area =>
      area.id === id
        ? { ...area, progress: newProgress, lastUpdated: new Date().toISOString() }
        : area
    );
    setUserData({ ...userData, knowledgeAreas: updatedAreas });
  };

  const addMilestone = (id, milestone) => {
    const updatedAreas = userData.knowledgeAreas.map(area =>
      area.id === id
        ? {
            ...area,
            milestones: [...area.milestones, { text: milestone, date: new Date().toISOString() }],
            lastUpdated: new Date().toISOString()
          }
        : area
    );
    setUserData({ ...userData, knowledgeAreas: updatedAreas });
  };

  const deleteArea = (id) => {
    const updatedAreas = userData.knowledgeAreas.filter(area => area.id !== id);
    setUserData({ ...userData, knowledgeAreas: updatedAreas });
  };

  const getCategoryData = () => {
    const categoryCount = {};
    userData.knowledgeAreas.forEach(area => {
      categoryCount[area.category] = (categoryCount[area.category] || 0) + 1;
    });
    return Object.keys(categoryCount).map(key => ({
      name: key,
      value: categoryCount[key]
    }));
  };

  const getProgressData = () => {
    return userData.knowledgeAreas.map(area => ({
      name: area.name.substring(0, 15) + (area.name.length > 15 ? '...' : ''),
      progress: area.progress
    }));
  };

  const getAverageProgress = () => {
    if (userData.knowledgeAreas.length === 0) return 0;
    const total = userData.knowledgeAreas.reduce((sum, area) => sum + area.progress, 0);
    return Math.round(total / userData.knowledgeAreas.length);
  };

  return (
    <div className="knowledge-tracker">
      <div className="card">
        <div className="header-section">
          <h2>📚 Knowledge Tracker</h2>
          <button className="btn" onClick={() => setShowAddForm(!showAddForm)}>
            {showAddForm ? 'Cancel' : '+ Add Knowledge Area'}
          </button>
        </div>

        {showAddForm && (
          <div className="add-form">
            <div className="input-group">
              <label>Knowledge Area Name *</label>
              <input
                type="text"
                value={newArea.name}
                onChange={(e) => setNewArea({ ...newArea, name: e.target.value })}
                placeholder="e.g., React.js, Spanish, Public Speaking"
              />
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Category</label>
                <select
                  value={newArea.category}
                  onChange={(e) => setNewArea({ ...newArea, category: e.target.value })}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label>Current Level</label>
                <select
                  value={newArea.level}
                  onChange={(e) => setNewArea({ ...newArea, level: e.target.value })}
                >
                  {levels.map(level => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label>Target Level</label>
                <select
                  value={newArea.targetLevel}
                  onChange={(e) => setNewArea({ ...newArea, targetLevel: e.target.value })}
                >
                  {levels.map(level => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="input-group">
              <label>Notes</label>
              <textarea
                value={newArea.notes}
                onChange={(e) => setNewArea({ ...newArea, notes: e.target.value })}
                placeholder="Add any notes about your learning goals..."
              />
            </div>

            <button className="btn" onClick={handleAddArea}>
              Add Knowledge Area
            </button>
          </div>
        )}
      </div>

      {userData.knowledgeAreas.length > 0 && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <h3>{userData.knowledgeAreas.length}</h3>
              <p>Knowledge Areas</p>
            </div>
            <div className="stat-card">
              <h3>{getAverageProgress()}%</h3>
              <p>Average Progress</p>
            </div>
            <div className="stat-card">
              <h3>{userData.knowledgeAreas.filter(a => a.progress === 100).length}</h3>
              <p>Completed</p>
            </div>
          </div>

          <div className="charts-grid">
            <div className="card">
              <h3>Progress by Knowledge Area</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={getProgressData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="progress" fill="#667eea" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h3>Knowledge Areas by Category</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={getCategoryData()}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {getCategoryData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="knowledge-list">
            {userData.knowledgeAreas.map(area => (
              <div key={area.id} className="knowledge-item card">
                <div className="knowledge-header">
                  <div>
                    <h3>{area.name}</h3>
                    <div className="badges">
                      <span className="badge badge-info">{area.category}</span>
                      <span className="badge badge-warning">{area.level} → {area.targetLevel}</span>
                    </div>
                  </div>
                  <button className="btn-delete" onClick={() => deleteArea(area.id)}>
                    🗑️
                  </button>
                </div>

                <div className="progress-section">
                  <div className="progress-header">
                    <span>Progress: {area.progress}%</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={area.progress}
                      onChange={(e) => updateProgress(area.id, parseInt(e.target.value))}
                      className="progress-slider"
                    />
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{ width: `${area.progress}%` }}
                    />
                  </div>
                </div>

                {area.notes && (
                  <div className="notes-section">
                    <strong>Notes:</strong> {area.notes}
                  </div>
                )}

                <div className="milestones-section">
                  <strong>Milestones:</strong>
                  {area.milestones && area.milestones.length > 0 ? (
                    <ul>
                      {area.milestones.map((milestone, idx) => (
                        <li key={idx}>
                          ✅ {milestone.text}
                          <span className="milestone-date">
                            {new Date(milestone.date).toLocaleDateString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="no-milestones">No milestones yet</p>
                  )}
                  <button
                    className="btn-small"
                    onClick={() => {
                      const milestone = prompt('Enter milestone:');
                      if (milestone) addMilestone(area.id, milestone);
                    }}
                  >
                    + Add Milestone
                  </button>
                </div>

                <div className="meta-info">
                  Last updated: {new Date(area.lastUpdated).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {userData.knowledgeAreas.length === 0 && !showAddForm && (
        <div className="card empty-state">
          <h3>📚 Start Tracking Your Knowledge</h3>
          <p>Add your first knowledge area to begin tracking your learning journey!</p>
          <button className="btn" onClick={() => setShowAddForm(true)}>
            + Add Your First Knowledge Area
          </button>
        </div>
      )}
    </div>
  );
};

export default KnowledgeTracker;
