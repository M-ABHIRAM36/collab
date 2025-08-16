const mongoose = require('mongoose');

const SlideSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true
  },
  name: {
    type: String,
    default: 'Untitled Slide'
  },
  elements: [{
    type: {
      type: String,
      enum: ['rectangle', 'ellipse', 'line', 'text', 'brush', 'image', 'custom'],
      required: true
    },
    x: Number,
    y: Number,
    width: Number,
    height: Number,
    points: [{ x: Number, y: Number }],
    text: String,
    fontSize: Number,
    fontFamily: String,
    fill: String,
    stroke: String,
    strokeWidth: Number,
    customProps: mongoose.Schema.Types.Mixed,
    brushType: String,
    opacity: Number,
    rotation: Number,
    imageData: String
  }],
  background: {
    type: String,
    default: '#ffffff'
  }
});

const WhiteboardSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    default: 'Untitled Whiteboard'
  },
  userId: {
    type: String,
    required: true
  },
  slides: [SlideSchema],
  customShapes: [{
    name: String,
    type: String,
    points: [{ x: Number, y: Number }],
    fill: String,
    stroke: String,
    strokeWidth: Number
  }],
  lastModified: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Whiteboard', WhiteboardSchema); 