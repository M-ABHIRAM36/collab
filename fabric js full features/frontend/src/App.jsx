import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Whiteboard from './pages/Whiteboard';
import Header from './components/Header';

const App = () => {
  // For simplicity, we're using a fixed user ID
  // In a real app, this would come from authentication
  const userId = "user123";

  return (
    <div className="app-container">
      <Header />
      <div className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard userId={userId} />} />
          <Route path="/whiteboard/new" element={<Whiteboard userId={userId} isNew={true} />} />
          <Route path="/whiteboard/:id" element={<Whiteboard userId={userId} />} />
        </Routes>
      </div>
    </div>
  );
};

export default App; 