import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Whiteboard API
export const getWhiteboards = async (userId) => {
  try {
    const response = await api.get(`/whiteboards/user/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching whiteboards:', error);
    throw error;
  }
};

export const getWhiteboardById = async (id) => {
  try {
    const response = await api.get(`/whiteboards/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching whiteboard:', error);
    throw error;
  }
};

export const createWhiteboard = async (whiteboardData) => {
  try {
    const response = await api.post('/whiteboards', whiteboardData);
    return response.data;
  } catch (error) {
    console.error('Error creating whiteboard:', error);
    throw error;
  }
};

export const updateWhiteboard = async (id, updates) => {
  try {
    const response = await api.put(`/whiteboards/${id}`, updates);
    return response.data;
  } catch (error) {
    console.error('Error updating whiteboard:', error);
    throw error;
  }
};

export const deleteWhiteboard = async (id) => {
  try {
    const response = await api.delete(`/whiteboards/${id}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting whiteboard:', error);
    throw error;
  }
};

// Slide API
export const addSlide = async (whiteboardId, slideName) => {
  try {
    const response = await api.post(`/whiteboards/${whiteboardId}/slides`, { slideName });
    return response.data;
  } catch (error) {
    console.error('Error adding slide:', error);
    throw error;
  }
};

export const updateSlide = async (whiteboardId, slideId, updates) => {
  try {
    const response = await api.put(`/whiteboards/${whiteboardId}/slides/${slideId}`, updates);
    return response.data;
  } catch (error) {
    console.error('Error updating slide:', error);
    throw error;
  }
};

export const deleteSlide = async (whiteboardId, slideId) => {
  try {
    const response = await api.delete(`/whiteboards/${whiteboardId}/slides/${slideId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting slide:', error);
    throw error;
  }
};

// Custom Shapes API
export const addCustomShape = async (whiteboardId, customShape) => {
  try {
    const response = await api.post(`/whiteboards/${whiteboardId}/custom-shapes`, customShape);
    return response.data;
  } catch (error) {
    console.error('Error adding custom shape:', error);
    throw error;
  }
}; 