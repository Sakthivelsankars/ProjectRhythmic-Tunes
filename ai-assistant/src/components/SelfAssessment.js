import React, { useState } from 'react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import './SelfAssessment.css';

const SelfAssessment = ({ userData, setUserData }) => {
  const [currentAssessment, setCurrentAssessment] = useState({
    date: new Date().toISOString().split('T')[0],
    scores: {
      'Physical Health': 5,
      'Mental Health': 5,
      'Career/Work': 5,
      'Relationships': 5,
      'Personal Growth': 5,
      'Financial': 5,
      'Creativity': 5,
      'Life Satisfaction': 5
    },
    notes: ''
  });

  const [showForm, setShowForm] = useState(false);

  const categories = Object.keys(currentAssessment.scores);

  const handleScoreChange = (category, value) => {
    setCurrentAssessment({
      ...currentAssessment,
      scores: {
        ...currentAssessment.scores,
        [category]: parseInt(value)
      }
    });
  };

  const handleSubmit = () => {
    const assessmentWithId = {
      ...currentAssessment,
      id: Date.now(),
      timestamp: new Date().toISOString()
    };

    setUserData({
      ...userData,
      assessments: [...userData.assessments, assessmentWithId]
    });

    setCurrentAssessment({
      date: new Date().toISOString().split('T')[0],
      scores: {
        'Physical Health': 5,
        'Mental Health': 5,
        'Career/Work': 5,
        'Relationships': 5,
        'Personal Growth': 5,
        'Financial': 5,
        'Creativity': 5,
        'Life Satisfaction': 5
      },
      notes: ''
    });
    setShowForm(false);
  };

  const getRadarData = (assessment) => {
    return Object.keys(assessment.scores).map(key => ({
      category: key,
      score: assessment.scores[key]
    }));
  };

  const getProgressData = () => {
    if (userData.assessments.length === 0) return [];

    const sortedAssessments = [...userData.assessments].sort(
      (a, b) => new Date(a.date) - new Date(b.date)
    );

    return sortedAssessments.map(assessment => {
      const avgScore = Object.values(assessment.scores).reduce((a, b) => a + b, 0) / 
                       Object.values(assessment.scores).length;
      return {
        date: new Date(assessment.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        'Average Score': parseFloat(avgScore.toFixed(1)),
        ...assessment.scores
      };
    });
  };

  const getLatestAssessment = () => {
    if (userData.assessments.length === 0) return null;
    return userData.assessments[userData.assessments.length - 1];
  };

  const getAverageScore = (assessment) => {
    const scores = Object.values(assessment.scores);
    return (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1);
  };

  const getScoreColor = (score) => {
    if (score >= 8) return '#28a745';
    if (score >= 6) return '#ffc107';
    if (score >= 4) return '#fd7e14';
    return '#dc3545';
  };

  const getRecommendations = (scores) => {
    const recommendations = [];
    Object.entries(scores).forEach(([category, score]) => {
      if (score < 5) {
        recommendations.push({
          category,
          priority: 'High',
          message: `Your ${category} score is low. Consider prioritizing this area for improvement.`
        });
      } else if (score < 7) {
        recommendations.push({
          category,
          priority: 'Medium',
          message: `Your ${category} could use some attention. Small improvements here can make a big difference.`
        });
      }
    });
    return recommendations.sort((a, b) => {
      const priorityOrder = { 'High': 0, 'Medium': 1 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  };

  const deleteAssessment = (id) => {
    const updatedAssessments = userData.assessments.filter(a => a.id !== id);
    setUserData({ ...userData, assessments: updatedAssessments });
  };

  const latestAssessment = getLatestAssessment();

  return (
    <div className="self-assessment">
      <div className="card">
        <div className="header-section">
          <h2>📊 Self-Assessment</h2>
          <button className="btn" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ New Assessment'}
          </button>
        </div>

        <p className="intro-text">
          Regular self-assessment helps you track your progress across different life areas.
          Rate each category from 1 (needs improvement) to 10 (excellent).
        </p>

        {showForm && (
          <div className="assessment-form">
            <div className="input-group">
              <label>Assessment Date</label>
              <input
                type="date"
                value={currentAssessment.date}
                onChange={(e) => setCurrentAssessment({ ...currentAssessment, date: e.target.value })}
              />
            </div>

            <div className="scores-grid">
              {categories.map(category => (
                <div key={category} className="score-item">
                  <label>{category}</label>
                  <div className="score-input">
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={currentAssessment.scores[category]}
                      onChange={(e) => handleScoreChange(category, e.target.value)}
                      style={{
                        background: `linear-gradient(to right, ${getScoreColor(currentAssessment.scores[category])} 0%, ${getScoreColor(currentAssessment.scores[category])} ${currentAssessment.scores[category] * 10}%, #e0e0e0 ${currentAssessment.scores[category] * 10}%, #e0e0e0 100%)`
                      }}
                    />
                    <span className="score-value" style={{ color: getScoreColor(currentAssessment.scores[category]) }}>
                      {currentAssessment.scores[category]}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="input-group">
              <label>Notes (Optional)</label>
              <textarea
                value={currentAssessment.notes}
                onChange={(e) => setCurrentAssessment({ ...currentAssessment, notes: e.target.value })}
                placeholder="Add any thoughts, reflections, or context about your current state..."
              />
            </div>

            <button className="btn" onClick={handleSubmit}>
              Save Assessment
            </button>
          </div>
        )}
      </div>

      {latestAssessment && (
        <div className="card">
          <h3>📈 Latest Assessment Overview</h3>
          <div className="latest-stats">
            <div className="stat-item">
              <span className="stat-label">Date:</span>
              <span className="stat-value">{new Date(latestAssessment.date).toLocaleDateString()}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Average Score:</span>
              <span className="stat-value" style={{ color: getScoreColor(parseFloat(getAverageScore(latestAssessment))) }}>
                {getAverageScore(latestAssessment)}/10
              </span>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={getRadarData(latestAssessment)}>
              <PolarGrid />
              <PolarAngleAxis dataKey="category" />
              <PolarRadiusAxis angle={90} domain={[0, 10]} />
              <Radar
                name="Score"
                dataKey="score"
                stroke="#667eea"
                fill="#667eea"
                fillOpacity={0.6}
              />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>

          {latestAssessment.notes && (
            <div className="notes-section">
              <strong>Notes:</strong>
              <p>{latestAssessment.notes}</p>
            </div>
          )}
        </div>
      )}

      {latestAssessment && getRecommendations(latestAssessment.scores).length > 0 && (
        <div className="card recommendations">
          <h3>💡 Recommendations</h3>
          <div className="recommendations-list">
            {getRecommendations(latestAssessment.scores).map((rec, index) => (
              <div key={index} className={`recommendation-item ${rec.priority.toLowerCase()}`}>
                <div className="rec-header">
                  <span className="rec-category">{rec.category}</span>
                  <span className={`badge badge-${rec.priority === 'High' ? 'danger' : 'warning'}`}>
                    {rec.priority} Priority
                  </span>
                </div>
                <p>{rec.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {userData.assessments.length > 1 && (
        <div className="card">
          <h3>📊 Progress Over Time</h3>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={getProgressData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 10]} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="Average Score" stroke="#667eea" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {userData.assessments.length > 0 && (
        <div className="card">
          <h3>📋 Assessment History</h3>
          <div className="history-list">
            {[...userData.assessments].reverse().map(assessment => (
              <div key={assessment.id} className="history-item">
                <div className="history-header">
                  <div>
                    <strong>{new Date(assessment.date).toLocaleDateString()}</strong>
                    <span className="avg-score" style={{ color: getScoreColor(parseFloat(getAverageScore(assessment))) }}>
                      Average: {getAverageScore(assessment)}/10
                    </span>
                  </div>
                  <button className="btn-delete" onClick={() => deleteAssessment(assessment.id)}>
                    🗑️
                  </button>
                </div>
                <div className="scores-summary">
                  {Object.entries(assessment.scores).map(([category, score]) => (
                    <div key={category} className="score-badge">
                      <span className="category-name">{category}:</span>
                      <span className="score-num" style={{ color: getScoreColor(score) }}>
                        {score}
                      </span>
                    </div>
                  ))}
                </div>
                {assessment.notes && (
                  <div className="history-notes">
                    <em>"{assessment.notes}"</em>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {userData.assessments.length === 0 && !showForm && (
        <div className="card empty-state">
          <h3>📊 Start Your Self-Assessment Journey</h3>
          <p>
            Regular self-assessment is a powerful tool for personal growth. 
            Take your first assessment to establish a baseline and track your progress over time.
          </p>
          <button className="btn" onClick={() => setShowForm(true)}>
            + Take Your First Assessment
          </button>
        </div>
      )}
    </div>
  );
};

export default SelfAssessment;
