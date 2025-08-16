import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createSession } from '../services/api';
import { useSession } from '../context/SessionContext';

const HomePage = () => {
  const navigate = useNavigate();
  const { setUsername } = useSession();
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleCreateSession = async (e) => {
    e.preventDefault();
    
    if (!name.trim()) {
      setError('Please enter your name');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await createSession(name);
      
      if (response.success && response.sessionId) {
        // Set username in context
        setUsername(name);
        
        // Store username for future use
        localStorage.setItem('collablearn-username', name);
        
        // Navigate to session page
        navigate(`/session/${response.sessionId}`);
      } else {
        setError('Failed to create session. Please try again.');
      }
    } catch (err) {
      console.error('Error creating session:', err);
      setError('Failed to create session. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">CollabLearn</h1>
          <p className="text-gray-600">
            A collaborative code editor for learning and pair programming.
          </p>
        </div>
        
        <form onSubmit={handleCreateSession} className="space-y-4">
          {error && (
            <div className="bg-red-100 text-red-700 p-3 rounded-md text-sm">
              {error}
            </div>
          )}
          
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Your Name
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              required
            />
          </div>
          
          <button
            type="submit"
            className="w-full py-2 px-4 bg-primary text-white rounded-md hover:bg-secondary disabled:bg-gray-300"
            disabled={isLoading || !name.trim()}
          >
            {isLoading ? 'Creating...' : 'Create New Session'}
          </button>
        </form>
        
        <div className="mt-6 pt-6 border-t border-gray-200 text-center text-sm text-gray-600">
          <p>
            Have a session ID?{' '}
            <button
              onClick={() => {
                const sessionId = prompt('Enter session ID:');
                if (sessionId && sessionId.trim()) {
                  // Set username if available
                  if (name.trim()) {
                    setUsername(name);
                    localStorage.setItem('collablearn-username', name);
                  } else {
                    const storedUsername = localStorage.getItem('collablearn-username');
                    if (!storedUsername) {
                      const username = prompt('Enter your name:');
                      if (username && username.trim()) {
                        setUsername(username);
                        localStorage.setItem('collablearn-username', username);
                      } else {
                        return; // Don't navigate if no username
                      }
                    }
                  }
                  navigate(`/session/${sessionId.trim()}`);
                }
              }}
              className="text-primary hover:underline"
            >
              Join Existing Session
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default HomePage; 