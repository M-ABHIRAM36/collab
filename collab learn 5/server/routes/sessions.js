const express = require('express');
const router = express.Router();
const { nanoid } = require('nanoid');
const Session = require('../models/Session');

// Create a new session
router.post('/', async (req, res) => {
  try {
    const { username } = req.body;
    const { inMemorySessions, isMongoConnected } = req;
    
    if (!username) {
      return res.status(400).json({ error: 'Username is required' });
    }

    // Generate a unique session ID
    const sessionId = nanoid(10);
    
    if (isMongoConnected) {
      // Create a new session in MongoDB
      const session = new Session({
        sessionId,
        createdBy: username,
        code: '// Start coding here',
        language: 'javascript'
      });
      
      await session.save();
    } else {
      // Create in-memory session
      inMemorySessions.set(sessionId, {
        sessionId,
        createdBy: username,
        code: '// Start coding here',
        language: 'javascript',
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
        active: true
      });
    }
    
    res.status(201).json({
      success: true,
      sessionId,
      message: 'Session created successfully'
    });
  } catch (error) {
    console.error('Error creating session:', error);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

// Get session by ID
router.get('/:id', async (req, res) => {
  try {
    const sessionId = req.params.id;
    const { inMemorySessions, isMongoConnected } = req;
    
    let session;
    
    if (isMongoConnected) {
      session = await Session.findOne({ sessionId });
    } else {
      session = inMemorySessions.get(sessionId);
    }
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    
    res.status(200).json({
      success: true,
      session
    });
  } catch (error) {
    console.error('Error fetching session:', error);
    res.status(500).json({ error: 'Failed to fetch session' });
  }
});

// Update session code
router.put('/:id', async (req, res) => {
  try {
    const sessionId = req.params.id;
    const { code, language } = req.body;
    const { inMemorySessions, isMongoConnected } = req;
    
    let updatedSession;
    
    if (isMongoConnected) {
      updatedSession = await Session.findOneAndUpdate(
        { sessionId },
        { 
          code, 
          language, 
          updatedAt: Date.now()
        },
        { new: true }
      );
    } else {
      const session = inMemorySessions.get(sessionId);
      if (session) {
        session.code = code;
        session.language = language;
        session.updatedAt = Date.now();
        updatedSession = session;
      }
    }
    
    if (!updatedSession) {
      return res.status(404).json({ error: 'Session not found' });
    }
    
    res.status(200).json({
      success: true,
      session: updatedSession
    });
  } catch (error) {
    console.error('Error updating session:', error);
    res.status(500).json({ error: 'Failed to update session' });
  }
});

// Add a message to a session
router.post('/:id/messages', async (req, res) => {
  try {
    const sessionId = req.params.id;
    const { message, sender } = req.body;
    const { inMemorySessions, isMongoConnected } = req;
    
    if (!message || !sender) {
      return res.status(400).json({ error: 'Message and sender are required' });
    }
    
    let session;
    const timestamp = Date.now();
    
    if (isMongoConnected) {
      session = await Session.findOneAndUpdate(
        { sessionId },
        { 
          $push: { 
            messages: { 
              sender, 
              message, 
              timestamp
            } 
          },
          updatedAt: timestamp
        },
        { new: true }
      );
    } else {
      session = inMemorySessions.get(sessionId);
      if (session) {
        if (!session.messages) session.messages = [];
        session.messages.push({
          sender,
          message,
          timestamp
        });
        session.updatedAt = timestamp;
      }
    }
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    
    res.status(200).json({
      success: true,
      message: 'Message added successfully'
    });
  } catch (error) {
    console.error('Error adding message:', error);
    res.status(500).json({ error: 'Failed to add message' });
  }
});

module.exports = router; 