import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import ChatInterface from './components/ChatInterface';
import KnowledgeTracker from './components/KnowledgeTracker';
import GoalSetting from './components/GoalSetting';
import Dashboard from './components/Dashboard';
import SelfAssessment from './components/SelfAssessment';

function App() {
  const [userData, setUserData] = useState({
    conversations: [],
    knowledgeAreas: [],
    goals: [],
    assessments: []
  });

  useEffect(() => {
    const savedData = localStorage.getItem('aiAssistantData');
    if (savedData) {
      setUserData(JSON.parse(savedData));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('aiAssistantData', JSON.stringify(userData));
  }, [userData]);

  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-brand">
            <h1>🧠 AI Self-Improvement Assistant</h1>
          </div>
          <div className="nav-links">
            <Link to="/">Dashboard</Link>
            <Link to="/chat">AI Chat</Link>
            <Link to="/knowledge">Knowledge Tracker</Link>
            <Link to="/goals">Goals</Link>
            <Link to="/assessment">Self-Assessment</Link>
          </div>
        </nav>

        <div className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard userData={userData} />} />
            <Route path="/chat" element={<ChatInterface userData={userData} setUserData={setUserData} />} />
            <Route path="/knowledge" element={<KnowledgeTracker userData={userData} setUserData={setUserData} />} />
            <Route path="/goals" element={<GoalSetting userData={userData} setUserData={setUserData} />} />
            <Route path="/assessment" element={<SelfAssessment userData={userData} setUserData={setUserData} />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
