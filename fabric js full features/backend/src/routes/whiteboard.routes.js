const express = require('express');
const router = express.Router();
const whiteboardController = require('../controllers/whiteboard.controller');

// Whiteboard routes
router.post('/', whiteboardController.createWhiteboard);
router.get('/user/:userId', whiteboardController.getWhiteboards);
router.get('/:id', whiteboardController.getWhiteboardById);
router.put('/:id', whiteboardController.updateWhiteboard);
router.delete('/:id', whiteboardController.deleteWhiteboard);

// Slide routes
router.post('/:id/slides', whiteboardController.addSlide);
router.put('/:id/slides/:slideId', whiteboardController.updateSlide);
router.delete('/:id/slides/:slideId', whiteboardController.deleteSlide);

// Custom shapes routes
router.post('/:id/custom-shapes', whiteboardController.addCustomShape);

module.exports = router; 