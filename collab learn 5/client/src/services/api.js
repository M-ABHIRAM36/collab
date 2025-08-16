import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Session API calls
export const createSession = async (username) => {
  try {
    const response = await api.post('/sessions', { username });
    return response.data;
  } catch (error) {
    console.error('Error creating session:', error);
    throw error;
  }
};

export const getSession = async (sessionId) => {
  try {
    const response = await api.get(`/sessions/${sessionId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching session with ID ${sessionId}:`, error);
    throw error;
  }
};

export const updateSessionCode = async (sessionId, code, language) => {
  try {
    const response = await api.put(`/sessions/${sessionId}`, { code, language });
    return response.data;
  } catch (error) {
    console.error('Error updating session code:', error);
    throw error;
  }
};

export const addMessage = async (sessionId, message, sender) => {
  try {
    const response = await api.post(`/sessions/${sessionId}/messages`, { message, sender });
    return response.data;
  } catch (error) {
    console.error('Error adding message:', error);
    throw error;
  }
};

export default api; 