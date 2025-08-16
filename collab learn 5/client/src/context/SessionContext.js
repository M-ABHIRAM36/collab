import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getSocket, joinSession } from '../services/socket';
import { getSession } from '../services/api';

const SessionContext = createContext();

export const SessionProvider = ({ children }) => {
  const [sessionId, setSessionId] = useState(null);
  const [username, setUsername] = useState('');
  const [code, setCode] = useState('// Start coding here');
  const [language, setLanguage] = useState('javascript');
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [executionResult, setExecutionResult] = useState({ output: null, error: null });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [socket, setSocket] = useState(null);
  const [whiteboardData, setWhiteboardData] = useState({ 
    elements: [],
    appState: {
      viewBackgroundColor: "#121212",
      theme: "dark"
    }
  });

  // Load session from URL if available
  useEffect(() => {
    const path = window.location.pathname;
    const match = path.match(/\/session\/([^/]+)/);
    
    if (match && match[1]) {
      const urlSessionId = match[1];
      setSessionId(urlSessionId);
      
      // Try to load stored username
      const storedUsername = localStorage.getItem('collablearn-username');
      if (storedUsername) {
        setUsername(storedUsername);
      }
    }
  }, []);

  // Memoized function to update whiteboard data
  const updateWhiteboardData = useCallback((newData) => {
    setWhiteboardData(prevData => ({
      elements: newData.elements || prevData.elements,
      appState: newData.appState || prevData.appState
    }));
  }, []);

  // Connect to socket.io when sessionId and username are available
  useEffect(() => {
    if (sessionId && username) {
      setIsLoading(true);
      
      // Store username for future use
      localStorage.setItem('collablearn-username', username);
      
      // Get session data from API
      getSession(sessionId)
        .then(response => {
          const sessionData = response.session;
          setCode(sessionData.code || '// Start coding here');
          setLanguage(sessionData.language || 'javascript');
          setMessages(sessionData.messages || []);
          
          // Load whiteboard data if available
          if (sessionData.whiteboard) {
            if (sessionData.whiteboard.elements) {
              updateWhiteboardData({
                elements: sessionData.whiteboard.elements || [],
                appState: sessionData.whiteboard.appState || {
                  viewBackgroundColor: "#121212",
                  theme: "dark"
                }
              });
            }
          }
        })
        .catch(err => {
          setError('Failed to load session data');
          console.error('Error loading session:', err);
        })
        .finally(() => {
          setIsLoading(false);
        });
      
      // Connect to socket
      const socketInstance = getSocket();
      setSocket(socketInstance);
      joinSession(sessionId);
      
      // Set up event listeners
      socketInstance.on('connect', () => {
        setIsConnected(true);
      });
      
      socketInstance.on('disconnect', () => {
        setIsConnected(false);
      });
      
      socketInstance.on('user-joined', (data) => {
        setUsers(prevUsers => {
          if (!prevUsers.includes(data.socketId)) {
            return [...prevUsers, data.socketId];
          }
          return prevUsers;
        });
      });
      
      socketInstance.on('session-data', (data) => {
        if (data.code) setCode(data.code);
        if (data.language) setLanguage(data.language);
        if (data.messages) setMessages(data.messages);
        
        if (data.whiteboard && data.whiteboard.elements) {
          updateWhiteboardData({
            elements: data.whiteboard.elements || [],
            appState: data.whiteboard.appState || {
              viewBackgroundColor: "#121212",
              theme: "dark"
            }
          });
        }
      });
      
      socketInstance.on('code-update', (data) => {
        setCode(data.code);
        setLanguage(data.language);
      });
      
      socketInstance.on('new-message', (data) => {
        setMessages(prev => [...prev, data]);
      });
      
      socketInstance.on('execution-result', (result) => {
        setExecutionResult(result);
      });
      
      socketInstance.on('whiteboard-update', (data) => {
        if (data.elements) {
          updateWhiteboardData({
            elements: data.elements,
            appState: data.appState || {
              viewBackgroundColor: "#121212",
              theme: "dark"
            }
          });
        }
      });
      
      return () => {
        socketInstance.off('connect');
        socketInstance.off('disconnect');
        socketInstance.off('user-joined');
        socketInstance.off('session-data');
        socketInstance.off('code-update');
        socketInstance.off('new-message');
        socketInstance.off('execution-result');
        socketInstance.off('whiteboard-update');
      };
    }
  }, [sessionId, username, updateWhiteboardData]);

  const value = {
    sessionId,
    setSessionId,
    username,
    setUsername,
    code,
    setCode,
    language,
    setLanguage,
    messages,
    setMessages,
    users,
    isConnected,
    executionResult,
    setExecutionResult,
    isLoading,
    error,
    socket,
    whiteboardData
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
};

export const useSession = () => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession must be used within a SessionProvider');
  }
  return context;
};

export default SessionContext; 