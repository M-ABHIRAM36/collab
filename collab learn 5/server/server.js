const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const { nanoid } = require('nanoid');
const axios = require('axios');

// Routes
const sessionRoutes = require('./routes/sessions');

// Models
const Session = require('./models/Session');

// Utils
const { executeCode } = require('./utils/codeExecution');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// In-memory session storage as fallback if MongoDB is not available
const inMemorySessions = new Map();

// Database connection
let isMongoConnected = false;
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/collablearn')
  .then(() => {
    console.log('Connected to MongoDB');
    isMongoConnected = true;
  })
  .catch(err => {
    console.error('Could not connect to MongoDB', err);
    console.log('Using in-memory session storage instead');
  });

// API routes
app.use('/api/sessions', (req, res, next) => {
  // Attach in-memory sessions to the request if MongoDB is not connected
  req.inMemorySessions = inMemorySessions;
  req.isMongoConnected = isMongoConnected;
  next();
}, sessionRoutes);

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('New client connected', socket.id);
  
  // Join a session room
  socket.on('join-session', async (sessionId) => {
    socket.join(sessionId);
    console.log(`User ${socket.id} joined session ${sessionId}`);
    
    // Notify others in the room
    socket.to(sessionId).emit('user-joined', { socketId: socket.id });
    
    // Get session data and send to user
    try {
      if (isMongoConnected) {
        const session = await Session.findOne({ sessionId });
        if (session) {
          socket.emit('session-data', session);
        }
      } else if (inMemorySessions.has(sessionId)) {
        socket.emit('session-data', inMemorySessions.get(sessionId));
      }
    } catch (error) {
      console.error('Error fetching session:', error);
    }
  });
  
  // Handle code changes
  socket.on('code-change', (data) => {
    const { sessionId, code, language } = data;
    socket.to(sessionId).emit('code-update', { code, language });
    
    // Update in storage
    if (isMongoConnected) {
      // Update in database (not awaiting to avoid blocking)
      Session.findOneAndUpdate(
        { sessionId },
        { code, language, updatedAt: Date.now() },
        { upsert: false }
      ).catch(err => console.error('Error updating session:', err));
    } else if (inMemorySessions.has(sessionId)) {
      // Update in memory
      const session = inMemorySessions.get(sessionId);
      session.code = code;
      session.language = language;
      session.updatedAt = Date.now();
    }
  });
  
  // Handle chat messages
  socket.on('send-message', (data) => {
    const { sessionId, message, sender } = data;
    const newMessage = { message, sender, timestamp: Date.now() };
    io.to(sessionId).emit('new-message', newMessage);
    
    // Store the message
    if (isMongoConnected) {
      Session.findOneAndUpdate(
        { sessionId },
        { 
          $push: { messages: newMessage },
          updatedAt: Date.now()
        }
      ).catch(err => console.error('Error adding message:', err));
    } else if (inMemorySessions.has(sessionId)) {
      const session = inMemorySessions.get(sessionId);
      if (!session.messages) session.messages = [];
      session.messages.push(newMessage);
    }
  });
  
  // Handle code execution requests
  socket.on('execute-code', async (data) => {
    const { sessionId, code, language } = data;
    
    try {
      // Execute code using Piston API
      const result = await executeCode(code, language);
      io.to(sessionId).emit('execution-result', result);
    } catch (error) {
      io.to(sessionId).emit('execution-result', { 
        output: null, 
        error: 'Error executing code: ' + error.message 
      });
    }
  });
  
  // Handle whiteboard updates
  socket.on('whiteboard-update', (data) => {
    const { sessionId, elements, appState } = data;
    // Create the whiteboard update with Fabric.js format
    const whiteboardUpdate = {};
    
    if (elements) {
      whiteboardUpdate.elements = elements;
    }
    
    if (appState) {
      whiteboardUpdate.appState = appState;
    }
    
    // Broadcast to all clients in the session except sender
    socket.to(sessionId).emit('whiteboard-update', whiteboardUpdate);
    
    // Store whiteboard data in the session if MongoDB is connected
    if (isMongoConnected) {
      const updateData = {};
      
      if (elements) {
        updateData['whiteboard.elements'] = elements;
      }
      
      if (appState) {
        updateData['whiteboard.appState'] = appState;
      }
      
      updateData.updatedAt = Date.now();
      
      Session.findOneAndUpdate(
        { sessionId },
        { $set: updateData },
        { upsert: false }
      ).catch(err => console.error('Error updating whiteboard data:', err));
    } else if (inMemorySessions.has(sessionId)) {
      // Update in memory storage
      const session = inMemorySessions.get(sessionId);
      if (!session.whiteboard) session.whiteboard = {};
      
      if (elements) {
        session.whiteboard.elements = elements;
      }
      
      if (appState) {
        session.whiteboard.appState = appState;
      }
      
      session.updatedAt = Date.now();
    }
  });
  
  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('Client disconnected', socket.id);
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}); 