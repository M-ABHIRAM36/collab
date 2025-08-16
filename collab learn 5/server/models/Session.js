const mongoose = require('mongoose');

const SessionSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  createdBy: {
    type: String,
    required: true
  },
  code: {
    type: String,
    default: '// Start coding here'
  },
  language: {
    type: String,
    default: 'javascript'
  },
  messages: [{
    sender: String,
    message: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  whiteboard: {
    elements: {
      type: mongoose.Schema.Types.Mixed,
      default: []
    },
    appState: {
      type: mongoose.Schema.Types.Mixed,
      default: {
        viewBackgroundColor: "#121212",
        theme: "dark"
      }
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  active: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.model('Session', SessionSchema); 